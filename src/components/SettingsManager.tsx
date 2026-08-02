import React, { useState, useEffect, useMemo } from 'react';
import {
  ShieldCheck,
  Key,
  Lock,
  Cpu,
  Globe,
  Download,
  Save,
  CheckCircle2,
  AlertTriangle,
  Database,
  Terminal,
  RefreshCw,
  ShieldAlert,
  Activity,
  Clock,
  AlertCircle,
  Info,
  Filter,
  BarChart3,
  PieChart as PieChartIcon,
  PlusCircle,
  TrendingUp,
  CloudUpload,
  HardDrive,
  FileCheck,
  Copy,
  Shield,
  Check,
  Zap,
  Server,
  Users,
  UserPlus,
  UserX,
  Crown,
  UserCheck,
  Trash2,
  User,
  ShieldQuestion,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AIGatewayConfig, SecurityLog, ShopConfig, UserAccount, UserRole } from '../types';

interface SettingsManagerProps {
  shopConfig: ShopConfig;
  securityLogs: SecurityLog[];
  onSaveConfig: (partial: Partial<ShopConfig>) => void;
  onExportEnv: () => Promise<string>;
  userAccounts?: UserAccount[];
  activeUserAccount?: UserAccount;
  onSelectActiveUserAccount?: (user: UserAccount) => void;
  onCreateUser?: (userData: { name: string; email: string; role: UserRole; telegramHandle?: string }) => Promise<void>;
  onDeleteUser?: (userId: string) => Promise<void>;
  onUpdateUserStatus?: (userId: string, newStatus: 'ACTIVE' | 'SUSPENDED') => Promise<void>;
}

export const SettingsManager: React.FC<SettingsManagerProps> = ({
  shopConfig,
  securityLogs,
  onSaveConfig,
  onExportEnv,
  userAccounts = [],
  activeUserAccount,
  onSelectActiveUserAccount,
  onCreateUser,
  onDeleteUser,
  onUpdateUserStatus,
}) => {
  const [authTokenInput, setAuthTokenInput] = useState(shopConfig.authToken);
  const [shopNameInput, setShopNameInput] = useState(shopConfig.shopName);

  // User Accounts & Teammates Creation State
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [userNameInput, setUserNameInput] = useState('');
  const [userEmailInput, setUserEmailInput] = useState('');
  const [userRoleInput, setUserRoleInput] = useState<UserRole>('Teammate');
  const [userTelegramInput, setUserTelegramInput] = useState('');
  const [userActionNotice, setUserActionNotice] = useState<string | null>(null);

  // Dual AI Gateway State
  const [gatewayForm, setGatewayForm] = useState<AIGatewayConfig>(
    shopConfig.aiGateway || {
      activeProvider: 'gemini',
      geminiModel: 'gemini-2.5-flash',
      geminiApiKey: '',
      openaiBaseUrl: 'https://api.openai.com/v1',
      openaiApiKey: '',
      openaiModel: 'gpt-4o',
    }
  );

  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [exportedEnv, setExportedEnv] = useState<string | null>(null);

  // Encrypted Cloud Backup & Disaster Recovery State
  const [isBackingUp, setIsBackingUp] = useState(false);
  const [backupStep, setBackupStep] = useState<'IDLE' | 'SNAPSHOT' | 'ENCRYPTING' | 'UPLOADING' | 'VERIFYING' | 'COMPLETED'>('IDLE');
  const [backupResult, setBackupResult] = useState<any>(null);
  const [copiedChecksum, setCopiedChecksum] = useState(false);

  // Local state for security logs (supports live event simulation)
  const [logs, setLogs] = useState<SecurityLog[]>(securityLogs);

  // User Account Submission Handler (Admin only for creation)
  const handleCreateUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userNameInput.trim() || !userEmailInput.trim()) {
      setUserActionNotice('Error: Full Name and Email Address are required.');
      return;
    }

    const currentRole = activeUserAccount?.role || 'Admin';
    if (currentRole !== 'Admin') {
      setUserActionNotice('Access Denied: Only Admin accounts can create new Teammate accounts.');
      setTimeout(() => setUserActionNotice(null), 4000);
      return;
    }

    if (onCreateUser) {
      await onCreateUser({
        name: userNameInput.trim(),
        email: userEmailInput.trim(),
        role: userRoleInput,
        telegramHandle: userTelegramInput.trim(),
      });
      setUserActionNotice(`Successfully created ${userRoleInput} account for ${userNameInput.trim()}!`);
      setUserNameInput('');
      setUserEmailInput('');
      setUserTelegramInput('');
      setShowAddUserModal(false);
      setTimeout(() => setUserActionNotice(null), 4000);
    }
  };

  // User Account Deletion Handler (Admin only for deletion)
  const handleDeleteUserClick = async (user: UserAccount) => {
    const currentRole = activeUserAccount?.role || 'Admin';
    if (currentRole !== 'Admin') {
      setUserActionNotice('Access Denied: Only Admin accounts can delete Teammate accounts.');
      setTimeout(() => setUserActionNotice(null), 4000);
      return;
    }

    if (user.role === 'Admin' && userAccounts.filter((u) => u.role === 'Admin').length <= 1) {
      setUserActionNotice('Action Restricted: Cannot delete the primary Admin account.');
      setTimeout(() => setUserActionNotice(null), 4000);
      return;
    }

    if (window.confirm(`Are you sure you want to delete account "${user.name}" (${user.email})?`)) {
      if (onDeleteUser) {
        await onDeleteUser(user.id);
        setUserActionNotice(`Account "${user.name}" deleted successfully.`);
        setTimeout(() => setUserActionNotice(null), 4000);
      }
    }
  };

  useEffect(() => {
    if (securityLogs && securityLogs.length > 0) {
      setLogs(securityLogs);
    }
  }, [securityLogs]);

  // Timeline Visualization Filters & View State
  const [selectedAlertFilter, setSelectedAlertFilter] = useState<'ALL' | 'info' | 'warning' | 'critical'>('ALL');
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar');
  const [timeframe, setTimeframe] = useState<'24h' | '7d'>('24h');

  // Helper to resolve alert level for any log
  const resolveAlertLevel = (log: SecurityLog): 'info' | 'warning' | 'critical' => {
    if (log.alertLevel) return log.alertLevel;
    if (log.status === 'REJECTED_UNAUTHORIZED' || log.details.toLowerCase().includes('critical') || log.details.toLowerCase().includes('brute')) {
      return 'critical';
    }
    if (log.status === 'BLOCKED_DEPRECATED' || log.authType === 'LEGACY_SSL_KEY' || log.details.toLowerCase().includes('deprecated')) {
      return 'warning';
    }
    return 'info';
  };

  // Grouped Timeline Data for Recharts
  const timelineData = useMemo(() => {
    const rawLogs = logs.map((log) => ({
      ...log,
      resolvedLevel: resolveAlertLevel(log),
      parsedDate: new Date(log.timestamp),
    }));

    // Sort chronologically ascending
    rawLogs.sort((a, b) => a.parsedDate.getTime() - b.parsedDate.getTime());

    // Bucket into hourly or time-slot intervals
    const buckets: { [key: string]: { timeLabel: string; info: number; warning: number; critical: number; total: number } } = {};

    rawLogs.forEach((log) => {
      const date = log.parsedDate;
      let label = 'Unknown';

      if (!isNaN(date.getTime())) {
        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes() < 30 ? '00' : '30';
        label = `${hours}:${minutes}`;
      } else {
        label = log.timestamp.slice(11, 16) || '12:00';
      }

      if (!buckets[label]) {
        buckets[label] = { timeLabel: label, info: 0, warning: 0, critical: 0, total: 0 };
      }

      buckets[label][log.resolvedLevel] += 1;
      buckets[label].total += 1;
    });

    return Object.values(buckets);
  }, [logs]);

  // Alert Level Distribution Summary Counts
  const alertStats = useMemo(() => {
    let infoCount = 0;
    let warningCount = 0;
    let criticalCount = 0;

    logs.forEach((log) => {
      const lvl = resolveAlertLevel(log);
      if (lvl === 'info') infoCount++;
      if (lvl === 'warning') warningCount++;
      if (lvl === 'critical') criticalCount++;
    });

    const total = logs.length || 1;
    const pieData = [
      { name: 'Info', value: infoCount, color: '#06B6D4', percentage: Math.round((infoCount / total) * 100) },
      { name: 'Warning', value: warningCount, color: '#F59E0B', percentage: Math.round((warningCount / total) * 100) },
      { name: 'Critical', value: criticalCount, color: '#F43F5E', percentage: Math.round((criticalCount / total) * 100) },
    ];

    const healthScore = Math.max(0, 100 - criticalCount * 15 - warningCount * 5);

    return { infoCount, warningCount, criticalCount, totalCount: logs.length, pieData, healthScore };
  }, [logs]);

  // Filtered Logs list for detail view
  const filteredLogs = useMemo(() => {
    if (selectedAlertFilter === 'ALL') return logs;
    return logs.filter((log) => resolveAlertLevel(log) === selectedAlertFilter);
  }, [logs, selectedAlertFilter]);

  // Handler to simulate real-time security events for interactive testing
  const handleSimulateSecurityEvent = (type: 'info' | 'warning' | 'critical') => {
    const newId = `sec_sim_${Date.now()}`;
    const nowISO = new Date().toISOString();
    let newLog: SecurityLog;

    if (type === 'info') {
      newLog = {
        id: newId,
        timestamp: nowISO,
        authType: 'AUTH_TOKEN',
        status: 'ACCEPTED',
        ip: '192.168.1.10',
        endpoint: '/api/config',
        details: 'Simulated Event: Bearer Auth Token validated successfully for admin panel',
        alertLevel: 'info',
        eventType: 'LOGIN_SUCCESS',
      };
    } else if (type === 'warning') {
      newLog = {
        id: newId,
        timestamp: nowISO,
        authType: 'LEGACY_SSL_KEY',
        status: 'BLOCKED_DEPRECATED',
        ip: '198.51.100.22',
        endpoint: '/api/v1/legacy-auth',
        details: 'Simulated Event: Warning - Deprecated SSL key header intercepted and rejected',
        alertLevel: 'warning',
        eventType: 'SSL_DEPRECATED_ATTEMPT',
      };
    } else {
      newLog = {
        id: newId,
        timestamp: nowISO,
        authType: 'API_KEY',
        status: 'REJECTED_UNAUTHORIZED',
        ip: '45.33.99.104',
        endpoint: '/api/orders/dispatch',
        details: 'Simulated Event: CRITICAL ALERT - Unauthorized brute-force dispatch payload detected',
        alertLevel: 'critical',
        eventType: 'BRUTE_FORCE_SPIKE',
      };
    }

    setLogs((prev) => [newLog, ...prev]);
  };

  const handleSaveSecurityAndGateway = () => {
    onSaveConfig({
      shopName: shopNameInput.trim(),
      authToken: authTokenInput.trim(),
      aiGateway: gatewayForm,
    });

    setSaveMessage('Settings, Auth Tokens, and Dual AI Gateway configuration updated successfully!');
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleFetchExportEnv = async () => {
    const text = await onExportEnv();
    setExportedEnv(text);
  };

  const handleTriggerCloudBackup = async () => {
    setIsBackingUp(true);
    setBackupStep('SNAPSHOT');

    setTimeout(() => {
      setBackupStep('ENCRYPTING');
      setTimeout(() => {
        setBackupStep('UPLOADING');
        setTimeout(async () => {
          setBackupStep('VERIFYING');
          try {
            const res = await fetch('/api/backup/cloud-trigger', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
            });
            if (res.ok) {
              const data = await res.json();
              setBackupResult(data);
              setBackupStep('COMPLETED');

              // Log backup execution in live security logs
              if (data.backupId) {
                setLogs((prev) => [
                  {
                    id: `sec_backup_${Date.now()}`,
                    timestamp: new Date().toISOString(),
                    authType: 'AUTH_TOKEN',
                    status: 'ACCEPTED',
                    ip: '127.0.0.1 (Server Internal)',
                    endpoint: '/api/backup/cloud-trigger',
                    details: `Disaster Recovery Cloud Backup created & encrypted (AES-256-GCM). ID: ${data.backupId}`,
                    alertLevel: 'info',
                    eventType: 'SYSTEM_BACKUP_EXECUTED',
                  },
                  ...prev,
                ]);
              }
            } else {
              setBackupStep('IDLE');
            }
          } catch (e) {
            console.error('Error triggering cloud backup:', e);
            setBackupStep('IDLE');
          } finally {
            setIsBackingUp(false);
          }
        }, 500);
      }, 500);
    }, 500);
  };

  // Recharts Custom Tooltip Component
  const CustomTimelineTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#141414] border-2 border-[#141414] text-white p-3 font-mono text-xs shadow-xl space-y-1.5">
          <div className="font-bold text-amber-400 border-b border-[#383838] pb-1 flex items-center justify-between space-x-3">
            <span>Time Bucket: {label}</span>
            <span className="text-[10px] text-[#A3A3A3]">Security Timeline</span>
          </div>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between space-x-4">
              <span style={{ color: entry.color }} className="font-bold uppercase text-[11px] flex items-center space-x-1">
                <span className="w-2 h-2 inline-block rounded-full" style={{ backgroundColor: entry.color }} />
                <span>{entry.name}:</span>
              </span>
              <span className="font-bold text-white">{entry.value} events</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#141414] border-2 border-[#141414] text-[#E4E3E0] p-4 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Lock className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold font-mono uppercase text-white tracking-wide">
              Settings &amp; Security Credentials Hub
            </h2>
            <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-mono px-2 py-0.5 font-bold uppercase">
              AUTH_TOKENS SECURED HERE
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3]">
            All Bearer Auth Tokens, Webhook Secrets, SSL Key migration status, Dual AI Gateway parameters, and Recharts Security Events Timeline are managed here.
          </p>
        </div>

        <button
          onClick={handleSaveSecurityAndGateway}
          className="flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-[#141414] font-mono font-bold text-xs uppercase px-4 py-2.5 border border-[#141414] cursor-pointer shadow-sm self-start md:self-auto"
        >
          <Save className="w-4 h-4" />
          <span>Save All Settings</span>
        </button>
      </div>

      {saveMessage && (
        <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-3 font-mono text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* SECTION 1: AUTH TOKEN & SECURITY CREDENTIALS */}
      <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
        <h3 className="text-sm font-bold uppercase text-[#141414] border-b border-[#141414] pb-2 flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>1. Bearer Auth Token &amp; Shop Identity Credentials</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#141414] mb-1">
              Admin Shop Identifier Name
            </label>
            <input
              type="text"
              value={shopNameInput}
              onChange={(e) => setShopNameInput(e.target.value)}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#141414] mb-1">
              Store API Bearer Auth Token
            </label>
            <div className="relative">
              <input
                type="text"
                value={authTokenInput}
                onChange={(e) => setAuthTokenInput(e.target.value)}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono pr-24"
              />
              <button
                onClick={() => {
                  const newTok = `sec_tok_${Date.now()}_prod`;
                  setAuthTokenInput(newTok);
                  handleSimulateSecurityEvent('warning');
                }}
                className="absolute right-1 top-1 bottom-1 bg-[#141414] text-white font-mono text-[10px] font-bold uppercase px-2 cursor-pointer hover:bg-[#262626]"
              >
                Rotate Token
              </button>
            </div>
            <p className="text-[11px] text-[#666666] mt-1">
              Security Notice: Auth token is stored securely in Settings. All incoming API calls require this Bearer token.
            </p>
          </div>
        </div>

        {/* SSL Key Deprecation Status Banner */}
        <div className="bg-[#141414] text-[#E4E3E0] p-4 border border-[#383838] text-xs space-y-1">
          <div className="flex items-center space-x-2 text-rose-400 font-bold uppercase">
            <Lock className="w-4 h-4" />
            <span>SSL Key Authentication: REMOVED_DEPRECATED</span>
          </div>
          <p className="text-[#A3A3A3] text-[11px]">
            Legacy SSL key authentication has been completely removed in accordance with strict security standards. The system now exclusively uses Bearer Auth Tokens stored in this Settings section.
          </p>
        </div>
      </div>

      {/* DEDICATED RECHARTS VISUALIZATION: SECURITY & LOGIN EVENTS TIMELINE */}
      <div className="bg-white border-2 border-[#141414] p-5 space-y-5 font-mono">
        <div className="border-b border-[#141414] pb-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              <h3 className="text-sm font-bold uppercase text-[#141414]">
                Security &amp; Login Events Timeline Visualization
              </h3>
              <span className="bg-rose-100 text-rose-900 border border-rose-400 text-[10px] font-bold px-2 py-0.5 uppercase">
                RECHARTS ANALYTICS
              </span>
            </div>
            <p className="text-xs text-[#666666] mt-0.5">
              Real-time timeline tracking of authentication attempts, token rotations, legacy SSL blocks, and unauthorized access attempts categorized by alert level (Info, Warning, Critical).
            </p>
          </div>

          {/* Alert Level Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 bg-[#F4F3F0] p-1.5 border border-[#141414]">
            <span className="text-[10px] font-bold text-[#666666] uppercase px-1.5 flex items-center space-x-1">
              <Filter className="w-3 h-3 text-[#141414]" />
              <span>Filter Level:</span>
            </span>

            <button
              onClick={() => setSelectedAlertFilter('ALL')}
              className={`text-[10px] font-bold uppercase px-2.5 py-1 border cursor-pointer transition-colors ${
                selectedAlertFilter === 'ALL'
                  ? 'bg-[#141414] text-white border-[#141414]'
                  : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
              }`}
            >
              All ({alertStats.totalCount})
            </button>

            <button
              onClick={() => setSelectedAlertFilter('info')}
              className={`text-[10px] font-bold uppercase px-2.5 py-1 border cursor-pointer transition-colors ${
                selectedAlertFilter === 'info'
                  ? 'bg-cyan-600 text-white border-cyan-700'
                  : 'bg-cyan-50 text-cyan-900 border-cyan-400 hover:bg-cyan-100'
              }`}
            >
              Info ({alertStats.infoCount})
            </button>

            <button
              onClick={() => setSelectedAlertFilter('warning')}
              className={`text-[10px] font-bold uppercase px-2.5 py-1 border cursor-pointer transition-colors ${
                selectedAlertFilter === 'warning'
                  ? 'bg-amber-600 text-white border-amber-700'
                  : 'bg-amber-50 text-amber-900 border-amber-400 hover:bg-amber-100'
              }`}
            >
              Warning ({alertStats.warningCount})
            </button>

            <button
              onClick={() => setSelectedAlertFilter('critical')}
              className={`text-[10px] font-bold uppercase px-2.5 py-1 border cursor-pointer transition-colors ${
                selectedAlertFilter === 'critical'
                  ? 'bg-rose-600 text-white border-rose-700'
                  : 'bg-rose-50 text-rose-900 border-rose-400 hover:bg-rose-100'
              }`}
            >
              Critical ({alertStats.criticalCount})
            </button>
          </div>
        </div>

        {/* Security Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-[#F4F3F0] p-3 border border-[#141414] space-y-1">
            <div className="text-[10px] font-bold text-[#666666] uppercase flex items-center justify-between">
              <span>Total Security Events</span>
              <Activity className="w-3.5 h-3.5 text-[#141414]" />
            </div>
            <div className="text-xl font-bold text-[#141414]">{alertStats.totalCount}</div>
            <div className="text-[10px] text-[#666666]">Tracked across sessions</div>
          </div>

          <div className="bg-cyan-50 p-3 border border-cyan-400 space-y-1">
            <div className="text-[10px] font-bold text-cyan-900 uppercase flex items-center justify-between">
              <span>Info (Routine/Success)</span>
              <Info className="w-3.5 h-3.5 text-cyan-600" />
            </div>
            <div className="text-xl font-bold text-cyan-900">{alertStats.infoCount}</div>
            <div className="text-[10px] text-cyan-700">Valid logins &amp; API calls</div>
          </div>

          <div className="bg-amber-50 p-3 border border-amber-400 space-y-1">
            <div className="text-[10px] font-bold text-amber-900 uppercase flex items-center justify-between">
              <span>Warning (Deprecation/Token)</span>
              <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-xl font-bold text-amber-900">{alertStats.warningCount}</div>
            <div className="text-[10px] text-amber-700">SSL legacy &amp; rotations</div>
          </div>

          <div className="bg-rose-50 p-3 border border-rose-400 space-y-1">
            <div className="text-[10px] font-bold text-rose-900 uppercase flex items-center justify-between">
              <span>Critical (Unauth/Breach)</span>
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <div className="text-xl font-bold text-rose-900">{alertStats.criticalCount}</div>
            <div className="text-[10px] text-rose-700">Isolated threat attempts</div>
          </div>
        </div>

        {/* Recharts Timeline Graphs Container */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Main Timeline Chart (Stacked Bar / Area Chart) */}
          <div className="lg:col-span-2 bg-[#F4F3F0] border border-[#141414] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-300 pb-2">
              <span className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-2">
                <BarChart3 className="w-4 h-4 text-cyan-700" />
                <span>Event Timeline Volume by Alert Level</span>
              </span>

              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 bg-white border border-[#141414] p-0.5 text-[10px]">
                  <button
                    onClick={() => setChartType('bar')}
                    className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                      chartType === 'bar' ? 'bg-[#141414] text-white' : 'text-[#666666] hover:text-[#141414]'
                    }`}
                  >
                    Bar Chart
                  </button>
                  <button
                    onClick={() => setChartType('area')}
                    className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                      chartType === 'area' ? 'bg-[#141414] text-white' : 'text-[#666666] hover:text-[#141414]'
                    }`}
                  >
                    Area Curve
                  </button>
                </div>
              </div>
            </div>

            {/* Recharts Container */}
            <div className="h-64 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === 'bar' ? (
                  <BarChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D4" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                    <Tooltip content={<CustomTimelineTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }}
                      formatter={(value) => <span className="font-bold text-[#141414] uppercase">{value}</span>}
                    />
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'info') && (
                      <Bar dataKey="info" name="Info" stackId="a" fill="#06B6D4" radius={[0, 0, 0, 0]} />
                    )}
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'warning') && (
                      <Bar dataKey="warning" name="Warning" stackId="a" fill="#F59E0B" radius={[0, 0, 0, 0]} />
                    )}
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'critical') && (
                      <Bar dataKey="critical" name="Critical" stackId="a" fill="#F43F5E" radius={[2, 2, 0, 0]} />
                    )}
                  </BarChart>
                ) : (
                  <AreaChart data={timelineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D4" />
                    <XAxis dataKey="timeLabel" tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                    <Tooltip content={<CustomTimelineTooltip />} />
                    <Legend
                      wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }}
                      formatter={(value) => <span className="font-bold text-[#141414] uppercase">{value}</span>}
                    />
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'info') && (
                      <Area type="monotone" dataKey="info" name="Info" stroke="#06B6D4" fill="#06B6D4" fillOpacity={0.4} />
                    )}
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'warning') && (
                      <Area type="monotone" dataKey="warning" name="Warning" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.5} />
                    )}
                    {(selectedAlertFilter === 'ALL' || selectedAlertFilter === 'critical') && (
                      <Area type="monotone" dataKey="critical" name="Critical" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.6} />
                    )}
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* Alert Distribution Donut Chart (Recharts) */}
          <div className="bg-[#F4F3F0] border border-[#141414] p-4 flex flex-col justify-between space-y-3">
            <div className="border-b border-gray-300 pb-2">
              <span className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-2">
                <PieChartIcon className="w-4 h-4 text-emerald-700" />
                <span>Alert Category Ratio</span>
              </span>
            </div>

            <div className="h-44 w-full relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={alertStats.pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {alertStats.pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#141414" strokeWidth={1} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any, name: any) => [`${value} events`, `Alert Level: ${name}`]}
                    contentStyle={{ backgroundColor: '#141414', borderColor: '#141414', color: '#fff', fontSize: '11px', fontFamily: 'monospace' }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-lg font-bold text-[#141414]">{alertStats.healthScore}%</span>
                <span className="text-[9px] text-[#666666] font-bold uppercase">Security Health</span>
              </div>
            </div>

            {/* Distribution Legend List */}
            <div className="space-y-1.5 pt-1 border-t border-gray-300 text-[11px]">
              {alertStats.pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between font-bold">
                  <span className="flex items-center space-x-1.5" style={{ color: item.color }}>
                    <span className="w-2.5 h-2.5 inline-block border border-[#141414]" style={{ backgroundColor: item.color }} />
                    <span className="uppercase text-[#141414]">{item.name} Alerts</span>
                  </span>
                  <span className="text-[#141414]">
                    {item.value} ({item.percentage}%)
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Real-time Timeline Simulator Toolbar */}
        <div className="bg-slate-50 border border-slate-300 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2">
            <PlusCircle className="w-4 h-4 text-cyan-700" />
            <span className="font-bold text-slate-800 uppercase">Interactive Timeline Event Simulator:</span>
            <span className="text-[11px] text-[#666666]">Click to log simulated events live into Recharts chart</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleSimulateSecurityEvent('info')}
              className="bg-cyan-100 hover:bg-cyan-200 text-cyan-950 font-bold text-[10px] uppercase px-2.5 py-1 border border-cyan-400 cursor-pointer flex items-center space-x-1"
            >
              <Info className="w-3 h-3 text-cyan-700" />
              <span>+ Info Event</span>
            </button>
            <button
              onClick={() => handleSimulateSecurityEvent('warning')}
              className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-[10px] uppercase px-2.5 py-1 border border-amber-400 cursor-pointer flex items-center space-x-1"
            >
              <AlertTriangle className="w-3 h-3 text-amber-700" />
              <span>+ Warning Event</span>
            </button>
            <button
              onClick={() => handleSimulateSecurityEvent('critical')}
              className="bg-rose-100 hover:bg-rose-200 text-rose-950 font-bold text-[10px] uppercase px-2.5 py-1 border border-rose-400 cursor-pointer flex items-center space-x-1"
            >
              <AlertCircle className="w-3 h-3 text-rose-700" />
              <span>+ Critical Spike</span>
            </button>
          </div>
        </div>

        {/* Categorized Security & Login Event Feed Table */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between border-b border-[#141414] pb-2">
            <h4 className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-2">
              <Clock className="w-4 h-4 text-[#141414]" />
              <span>Categorized Event Audit Feed ({filteredLogs.length} Events)</span>
            </h4>
            <span className="text-[10px] text-[#666666] font-bold">
              Showing: {selectedAlertFilter.toUpperCase()} ALERTS
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-[#141414] text-xs">
              <thead>
                <tr className="bg-[#141414] text-white uppercase text-[10px]">
                  <th className="p-2.5 border border-[#262626]">Alert Level</th>
                  <th className="p-2.5 border border-[#262626]">Timestamp</th>
                  <th className="p-2.5 border border-[#262626]">Auth Type</th>
                  <th className="p-2.5 border border-[#262626]">Status</th>
                  <th className="p-2.5 border border-[#262626]">IP Address &amp; Endpoint</th>
                  <th className="p-2.5 border border-[#262626]">Event Details</th>
                </tr>
              </thead>
              <tbody>
                {filteredLogs.map((log) => {
                  const level = resolveAlertLevel(log);
                  let badgeStyle = 'bg-cyan-100 text-cyan-900 border-cyan-500';
                  if (level === 'warning') badgeStyle = 'bg-amber-100 text-amber-900 border-amber-500';
                  if (level === 'critical') badgeStyle = 'bg-rose-100 text-rose-900 border-rose-500';

                  return (
                    <tr key={log.id} className="border-b border-[#141414] hover:bg-[#F4F3F0]">
                      <td className="p-2.5">
                        <span className={`text-[10px] font-bold px-2 py-0.5 border uppercase ${badgeStyle}`}>
                          {level}
                        </span>
                      </td>
                      <td className="p-2.5 font-bold text-[#666666] text-[11px]">
                        {log.timestamp.replace('T', ' ').substring(0, 19)}
                      </td>
                      <td className="p-2.5 font-bold text-cyan-800">{log.authType}</td>
                      <td className="p-2.5 font-bold text-[#141414] text-[11px]">{log.status}</td>
                      <td className="p-2.5 text-[#666666] text-[11px]">
                        <span className="font-bold text-[#141414] block">{log.ip}</span>
                        <span>{log.endpoint}</span>
                      </td>
                      <td className="p-2.5 font-semibold text-[#141414] text-[11px]">{log.details}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 2: DUAL AI GATEWAY ENGINE CONFIGURATION */}
      <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
        <div className="border-b border-[#141414] pb-2 flex items-center justify-between">
          <h3 className="text-sm font-bold uppercase text-[#141414] flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-cyan-600" />
            <span>2. Dual AI Gateway Options (Gemini vs. OpenAI Compatible)</span>
          </h3>

          <span className="bg-cyan-100 text-cyan-900 border border-cyan-400 text-[10px] font-bold px-2 py-0.5 uppercase">
            ACTIVE PROVIDER: {gatewayForm.activeProvider.toUpperCase()}
          </span>
        </div>

        {/* Active Provider Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold uppercase text-[#141414]">
            Select Active AI Provider Gateway
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setGatewayForm({ ...gatewayForm, activeProvider: 'gemini' })}
              className={`p-3 text-left border-2 cursor-pointer transition-all ${
                gatewayForm.activeProvider === 'gemini'
                  ? 'bg-cyan-50 border-[#141414] text-[#141414]'
                  : 'bg-[#F4F3F0] border-[#E4E3E0] text-[#666666] hover:border-[#141414]'
              }`}
            >
              <div className="font-bold text-xs uppercase flex items-center space-x-2">
                <span>Option A: Google Gemini API</span>
                {gatewayForm.activeProvider === 'gemini' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-700" />
                )}
              </div>
              <p className="text-[11px] text-[#666666] mt-0.5">
                Uses Google GenAI SDK with models like `gemini-2.5-flash` or `gemini-2.5-pro`.
              </p>
            </button>

            <button
              onClick={() => setGatewayForm({ ...gatewayForm, activeProvider: 'openai_compatible' })}
              className={`p-3 text-left border-2 cursor-pointer transition-all ${
                gatewayForm.activeProvider === 'openai_compatible'
                  ? 'bg-cyan-50 border-[#141414] text-[#141414]'
                  : 'bg-[#F4F3F0] border-[#E4E3E0] text-[#666666] hover:border-[#141414]'
              }`}
            >
              <div className="font-bold text-xs uppercase flex items-center space-x-2">
                <span>Option B: OpenAI-Compatible Custom API</span>
                {gatewayForm.activeProvider === 'openai_compatible' && (
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-700" />
                )}
              </div>
              <p className="text-[11px] text-[#666666] mt-0.5">
                Custom Base Endpoint URL, custom API Key, and model (e.g. `gpt-4o`, `deepseek-chat`).
              </p>
            </button>
          </div>
        </div>

        {/* Gemini Settings Form */}
        {gatewayForm.activeProvider === 'gemini' && (
          <div className="bg-[#F4F3F0] p-4 border border-[#141414] space-y-3">
            <h4 className="text-xs font-bold uppercase text-[#141414]">Google Gemini Configuration</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-bold text-[#141414] mb-1">Gemini API Key</label>
                <input
                  type="password"
                  placeholder="AIzaSy..."
                  value={gatewayForm.geminiApiKey}
                  onChange={(e) => setGatewayForm({ ...gatewayForm, geminiApiKey: e.target.value })}
                  className="w-full bg-white border border-[#141414] p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#141414] mb-1">Gemini Model Alias</label>
                <select
                  value={gatewayForm.geminiModel}
                  onChange={(e) => setGatewayForm({ ...gatewayForm, geminiModel: e.target.value })}
                  className="w-full bg-white border border-[#141414] p-2 text-xs"
                >
                  <option value="gemini-2.5-flash">gemini-2.5-flash (Fast &amp; Recommended)</option>
                  <option value="gemini-2.5-pro">gemini-2.5-pro (Advanced Reasoning)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* OpenAI Compatible Settings Form */}
        {gatewayForm.activeProvider === 'openai_compatible' && (
          <div className="bg-[#F4F3F0] p-4 border border-[#141414] space-y-3">
            <h4 className="text-xs font-bold uppercase text-[#141414]">OpenAI-Compatible Custom API Configuration</h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-[#141414] mb-1">
                  Custom Base Endpoint URL
                </label>
                <input
                  type="text"
                  placeholder="https://api.openai.com/v1 OR https://my-custom-proxy.net/v1"
                  value={gatewayForm.openaiBaseUrl}
                  onChange={(e) => setGatewayForm({ ...gatewayForm, openaiBaseUrl: e.target.value })}
                  className="w-full bg-white border border-[#141414] p-2 text-xs"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#141414] mb-1">Custom Model Name</label>
                <input
                  type="text"
                  placeholder="e.g. gpt-4o OR deepseek-chat"
                  value={gatewayForm.openaiModel}
                  onChange={(e) => setGatewayForm({ ...gatewayForm, openaiModel: e.target.value })}
                  className="w-full bg-white border border-[#141414] p-2 text-xs"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-bold text-[#141414] mb-1">API Secret Key</label>
                <input
                  type="password"
                  placeholder="sk-..."
                  value={gatewayForm.openaiApiKey}
                  onChange={(e) => setGatewayForm({ ...gatewayForm, openaiApiKey: e.target.value })}
                  className="w-full bg-white border border-[#141414] p-2 text-xs"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* SECTION 3: ENVIRONMENT EXPORTER */}
      <div className="bg-white border-2 border-[#141414] p-5 space-y-3 font-mono">
        <h3 className="text-sm font-bold uppercase text-[#141414] border-b border-[#141414] pb-2 flex items-center justify-between">
          <span>Environment Config Exporter</span>
          <button
            onClick={handleFetchExportEnv}
            className="bg-[#141414] text-white hover:bg-[#262626] text-[10px] font-bold uppercase px-2.5 py-1 cursor-pointer flex items-center space-x-1"
          >
            <Download className="w-3 h-3 text-amber-400" />
            <span>Export .env</span>
          </button>
        </h3>

        <p className="text-xs text-[#666666]">
          Generates standardized environment file containing current Bearer Auth token, Bot Token, and AI Gateway parameters.
        </p>

        {exportedEnv && (
          <textarea
            readOnly
            value={exportedEnv}
            rows={6}
            className="w-full bg-[#141414] text-amber-300 p-3 text-xs font-mono border border-[#383838]"
          />
        )}
      </div>

      {/* SECTION 4: DISASTER RECOVERY & ENCRYPTED CLOUD BACKUP */}
      <div className="bg-white border-2 border-[#141414] p-5 space-y-5 font-mono">
        <div className="border-b-2 border-[#141414] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center space-x-2">
              <Shield className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-black uppercase text-[#141414]">
                4. Disaster Recovery &amp; Encrypted Cloud Backup
              </h3>
            </div>
            <p className="text-xs text-[#555555] mt-1">
              Trigger instant AES-256 encrypted snapshots of shop configs, bot registries, wallet balances, and Cloud SQL database state to secondary cloud storage location.
            </p>
          </div>

          <button
            onClick={handleTriggerCloudBackup}
            disabled={isBackingUp}
            className="bg-[#141414] hover:bg-[#262626] text-white border-2 border-[#141414] font-black text-xs uppercase px-4 py-2.5 flex items-center space-x-2 cursor-pointer shadow-md disabled:opacity-50 transition-all active:scale-95"
          >
            {isBackingUp ? (
              <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
            ) : (
              <CloudUpload className="w-4 h-4 text-emerald-400" />
            )}
            <span>{isBackingUp ? 'Executing Encrypted Backup...' : 'Trigger Cloud Backup'}</span>
          </button>
        </div>

        {/* Live Multi-Step Backup Pipeline Progress Indicator */}
        {isBackingUp && (
          <div className="bg-[#141414] text-white p-4 border border-[#141414] space-y-3">
            <div className="flex items-center justify-between text-xs border-b border-[#333333] pb-2">
              <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>ACTIVE PIPELINE: ENCRYPTED DISASTER RECOVERY BACKUP</span>
              </span>
              <span className="text-[10px] text-gray-400 uppercase font-bold">AES-256-GCM + SHA-512</span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[11px]">
              <div className={`p-2 border ${backupStep === 'SNAPSHOT' ? 'bg-amber-950/80 border-amber-400 text-amber-300' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>
                1. State Snapshot
              </div>
              <div className={`p-2 border ${backupStep === 'ENCRYPTING' ? 'bg-amber-950/80 border-amber-400 text-amber-300' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>
                2. AES-256 Encryption
              </div>
              <div className={`p-2 border ${backupStep === 'UPLOADING' ? 'bg-amber-950/80 border-amber-400 text-amber-300' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>
                3. Secondary Cloud Mirror
              </div>
              <div className={`p-2 border ${backupStep === 'VERIFYING' ? 'bg-amber-950/80 border-amber-400 text-amber-300' : 'bg-gray-900 border-gray-800 text-gray-500'}`}>
                4. Checksum Verification
              </div>
            </div>
          </div>
        )}

        {/* Last Backup Summary Card & Manifest Details */}
        {backupResult && (
          <div className="bg-emerald-50/60 border-2 border-emerald-500 p-4 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-emerald-300 pb-3">
              <div>
                <span className="bg-emerald-600 text-white text-[10px] font-black px-2 py-0.5 uppercase inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-white" />
                  <span>ENCRYPTED CLOUD BACKUP CREATED &amp; VERIFIED</span>
                </span>
                <h4 className="text-sm font-black text-emerald-950 mt-1 flex items-center gap-2">
                  <span>Backup ID: {backupResult.backupId}</span>
                </h4>
              </div>

              <div className="flex items-center space-x-2">
                <a
                  href={backupResult.downloadUrl}
                  download={`${backupResult.backupId}.json`}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs uppercase px-3 py-1.5 flex items-center space-x-1.5 cursor-pointer text-decoration-none"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download File</span>
                </a>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(backupResult.checksum);
                    setCopiedChecksum(true);
                    setTimeout(() => setCopiedChecksum(false), 3000);
                  }}
                  className="bg-[#141414] hover:bg-[#262626] text-white font-bold text-xs uppercase px-3 py-1.5 flex items-center space-x-1.5 cursor-pointer"
                >
                  {copiedChecksum ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedChecksum ? 'Hash Copied!' : 'Copy SHA-512'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="bg-white p-3 border border-emerald-300">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Secondary Location</span>
                <strong className="text-emerald-950 font-mono text-[11px] block truncate" title={backupResult.destination}>
                  {backupResult.destination}
                </strong>
                <span className="text-[10px] text-gray-600 block mt-0.5">{backupResult.storageRegion}</span>
              </div>

              <div className="bg-white p-3 border border-emerald-300">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Encryption Standard</span>
                <strong className="text-emerald-950 font-bold block">{backupResult.encryption}</strong>
                <span className="text-[10px] text-gray-600 block mt-0.5">Payload Size: {backupResult.sizeFormatted}</span>
              </div>

              <div className="bg-white p-3 border border-emerald-300">
                <span className="text-[10px] font-bold text-emerald-800 uppercase block">Timestamp</span>
                <strong className="text-emerald-950 font-bold block">{backupResult.timestamp}</strong>
                <span className="text-[10px] text-gray-600 block mt-0.5">Disaster Recovery Sync</span>
              </div>
            </div>

            {/* Backup Manifest Breakdown */}
            {backupResult.manifest && (
              <div className="bg-white p-3 border border-emerald-300 text-xs space-y-2">
                <span className="font-black text-emerald-950 uppercase block text-[11px] flex items-center gap-1">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Backed Up State Manifest Snapshot:</span>
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-bold text-gray-800">
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Shop Config</span>
                    <span>{backupResult.manifest.shopConfig.shopName}</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Broadcaster Cluster</span>
                    <span>{backupResult.manifest.broadcasterClusterCount} Cluster Bots</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Supplier APIs</span>
                    <span>{backupResult.manifest.supplierApisCount} Suppliers</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Curated Catalog</span>
                    <span>{backupResult.manifest.curatedProductsCount} Products</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Manual Orders</span>
                    <span>{backupResult.manifest.manualOrdersCount} Orders</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200">
                    <span className="text-[9px] text-emerald-800 uppercase block">Deposit Ledgers</span>
                    <span>{backupResult.manifest.depositTransactionsCount} Transactions</span>
                  </div>
                  <div className="bg-emerald-50/50 p-2 border border-emerald-200 sm:col-span-2">
                    <span className="text-[9px] text-emerald-800 uppercase block">Cloud SQL DB State</span>
                    <span>{backupResult.manifest.cloudSqlDatabaseState.instance} ({backupResult.manifest.cloudSqlDatabaseState.region})</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* SECTION 5: USER ACCOUNTS & TEAMMATE ACCESS CONTROL */}
        <div className="bg-[#1C1C1C] text-white p-6 border-2 border-[#262626] space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#262626] pb-4">
            <div>
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-bold font-mono uppercase tracking-wider text-white">
                  5. USER ACCOUNTS & TEAMMATES ACCESS CONTROL
                </h3>
              </div>
              <p className="text-xs font-mono text-[#A3A3A3] mt-1">
                Manage system users (Admin & Teammates). Admins create & delete Teammate accounts. All user control levels are equal across all features.
              </p>
            </div>

            <button
              onClick={() => {
                if (activeUserAccount?.role !== 'Admin') {
                  setUserActionNotice('Access Denied: Admin role required to create Teammate accounts. Switch active account to Admin below.');
                  setTimeout(() => setUserActionNotice(null), 4000);
                  return;
                }
                setShowAddUserModal(true);
              }}
              className="flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold text-xs px-4 py-2.5 transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>+ CREATE TEAMMATE ACCOUNT</span>
            </button>
          </div>

          {/* User Action Feedback Banner */}
          {userActionNotice && (
            <div className={`p-3 border font-mono text-xs flex items-center justify-between ${
              userActionNotice.toLowerCase().includes('error') || userActionNotice.toLowerCase().includes('denied')
                ? 'bg-rose-950/80 border-rose-500 text-rose-200'
                : 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
            }`}>
              <div className="flex items-center space-x-2">
                <Info className="w-4 h-4" />
                <span>{userActionNotice}</span>
              </div>
              <button onClick={() => setUserActionNotice(null)} className="text-xs hover:underline">Dismiss</button>
            </div>
          )}

          {/* Active Session Account Simulator */}
          <div className="bg-[#262626] p-4 border border-[#383838] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-amber-400/10 border border-amber-400/40 flex items-center justify-center font-mono font-bold text-amber-400">
                  {activeUserAccount?.role === 'Admin' ? <Crown className="w-5 h-5 text-amber-400" /> : <Users className="w-5 h-5 text-cyan-400" />}
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-mono text-[#A3A3A3]">ACTIVE SESSION ACCOUNT:</span>
                    <strong className="text-sm font-mono text-white">{activeUserAccount?.name || 'Super Admin'}</strong>
                    <span className={`text-[10px] font-mono font-bold px-2 py-0.5 border ${
                      activeUserAccount?.role === 'Admin'
                        ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                        : 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40'
                    }`}>
                      {activeUserAccount?.role || 'Admin'}
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-gray-400">Email: {activeUserAccount?.email || 'admin@aexbot.io'}</p>
                </div>
              </div>

              {/* Active User Switcher */}
              {userAccounts.length > 0 && onSelectActiveUserAccount && (
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono text-gray-400">Switch Account:</span>
                  <select
                    value={activeUserAccount?.id || ''}
                    onChange={(e) => {
                      const sel = userAccounts.find((u) => u.id === e.target.value);
                      if (sel) onSelectActiveUserAccount(sel);
                    }}
                    className="bg-[#141414] text-white border border-[#383838] px-3 py-1.5 font-mono text-xs focus:outline-none focus:border-amber-400"
                  >
                    {userAccounts.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {/* Equal Access Guarantee Banner */}
            <div className="bg-[#181818] p-3 border border-[#333] text-xs font-mono text-gray-300 flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>EQUAL CONTROL GUARANTEE:</strong> Both Admin and Teammates have equal 100% operational control across all shop tools (Selling Bot, Broadcaster Cluster, Supplier APIs, Deposit Gateways, and Settings). Admin accounts retain creation and deletion privileges over teammate accounts.
              </span>
            </div>
          </div>

          {/* User Accounts List */}
          <div className="space-y-3">
            <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-400 flex items-center justify-between">
              <span>REGISTERED USER ACCOUNTS ({userAccounts.length})</span>
              <span className="text-[10px] text-amber-400">
                ADMINS: {userAccounts.filter((u) => u.role === 'Admin').length} | TEAMMATES: {userAccounts.filter((u) => u.role === 'Teammate').length}
              </span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {userAccounts.map((u) => (
                <div
                  key={u.id}
                  className={`p-4 border transition-all ${
                    activeUserAccount?.id === u.id
                      ? 'bg-[#222222] border-amber-400 shadow-md'
                      : 'bg-[#181818] border-[#2A2A2A] hover:border-[#383838]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${
                        u.role === 'Admin' ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-cyan-400/20 text-cyan-300 border border-cyan-400/30'
                      }`}>
                        {u.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h5 className="font-mono font-bold text-sm text-white flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.id === activeUserAccount?.id && (
                            <span className="text-[9px] bg-amber-400/20 text-amber-300 border border-amber-400/40 px-1 py-0.2">YOU</span>
                          )}
                        </h5>
                        <p className="font-mono text-xs text-gray-400">{u.email}</p>
                        {u.telegramHandle && (
                          <span className="font-mono text-[11px] text-cyan-400 block">{u.telegramHandle}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <span className={`inline-flex items-center space-x-1 text-[10px] font-mono font-bold px-2 py-0.5 border ${
                        u.role === 'Admin'
                          ? 'bg-amber-400/20 text-amber-300 border-amber-400/40'
                          : 'bg-cyan-400/20 text-cyan-300 border-cyan-400/40'
                      }`}>
                        {u.role === 'Admin' ? <Crown className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}
                        <span>{u.role.toUpperCase()}</span>
                      </span>

                      <span className={`text-[10px] font-mono px-2 py-0.5 border ${
                        u.status === 'ACTIVE'
                          ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800'
                          : 'bg-rose-950/60 text-rose-400 border-rose-800'
                      }`}>
                        {u.status}
                      </span>
                    </div>
                  </div>

                  {/* Equal Control Indicator */}
                  <div className="bg-[#121212] p-2 border border-[#262626] text-[11px] font-mono text-gray-300 mb-3 flex items-center justify-between">
                    <span className="text-[#A3A3A3]">Control Level:</span>
                    <strong className="text-emerald-400 flex items-center gap-1">
                      <Check className="w-3 h-3 text-emerald-400" /> EQUAL FULL ACCESS
                    </strong>
                  </div>

                  <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 border-t border-[#262626] pt-2">
                    <div>
                      <span>Created: {u.createdAt?.split(' ')[0] || u.createdAt}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {/* Status Toggle Button */}
                      {onUpdateUserStatus && (
                        <button
                          onClick={() => onUpdateUserStatus(u.id, u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE')}
                          className="text-[10px] font-mono border border-gray-600 px-2 py-1 text-gray-300 hover:bg-gray-800 transition-colors cursor-pointer"
                        >
                          {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                        </button>
                      )}

                      {/* Delete Teammate Account Button (Admin only) */}
                      <button
                        onClick={() => handleDeleteUserClick(u)}
                        disabled={activeUserAccount?.role !== 'Admin'}
                        title={activeUserAccount?.role !== 'Admin' ? 'Admin role required to delete accounts' : 'Delete Account'}
                        className={`text-[10px] font-mono border px-2 py-1 flex items-center space-x-1 transition-colors cursor-pointer ${
                          activeUserAccount?.role === 'Admin'
                            ? 'border-rose-500/60 text-rose-400 hover:bg-rose-950 hover:border-rose-400'
                            : 'border-gray-700 text-gray-600 cursor-not-allowed opacity-50'
                        }`}
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal: Create User Account (Teammate / Admin) */}
        {showAddUserModal && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-[#1C1C1C] text-white border-2 border-amber-400 w-full max-w-md p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-[#383838] pb-3">
                <div className="flex items-center space-x-2">
                  <UserPlus className="w-5 h-5 text-amber-400" />
                  <h3 className="font-mono font-bold text-sm uppercase tracking-wider text-white">
                    CREATE TEAMMATE ACCOUNT
                  </h3>
                </div>
                <button
                  onClick={() => setShowAddUserModal(false)}
                  className="text-gray-400 hover:text-white font-mono text-xs cursor-pointer"
                >
                  [✕ CLOSE]
                </button>
              </div>

              <form onSubmit={handleCreateUserSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-gray-300 mb-1">
                    Full Name <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Connor"
                    value={userNameInput}
                    onChange={(e) => setUserNameInput(e.target.value)}
                    className="w-full bg-[#141414] text-white border border-[#383838] p-2.5 font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-gray-300 mb-1">
                    Email Address <span className="text-amber-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. sarah.ops@aexbot.io"
                    value={userEmailInput}
                    onChange={(e) => setUserEmailInput(e.target.value)}
                    className="w-full bg-[#141414] text-white border border-[#383838] p-2.5 font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-gray-300 mb-1">
                    Account Role
                  </label>
                  <select
                    value={userRoleInput}
                    onChange={(e) => setUserRoleInput(e.target.value as UserRole)}
                    className="w-full bg-[#141414] text-white border border-[#383838] p-2.5 font-mono text-xs focus:outline-none focus:border-amber-400"
                  >
                    <option value="Teammate">Teammate (Standard Operations)</option>
                    <option value="Admin">Admin (Super Management)</option>
                  </select>
                  <p className="text-[10px] font-mono text-gray-400 mt-1">
                    All accounts (Admin & Teammate) hold equal operational control level across all bot tools. Admins can create and delete teammates.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-mono uppercase text-gray-300 mb-1">
                    Telegram Handle <span className="text-gray-500">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. @sarah_ops_lead"
                    value={userTelegramInput}
                    onChange={(e) => setUserTelegramInput(e.target.value)}
                    className="w-full bg-[#141414] text-white border border-[#383838] p-2.5 font-mono text-xs focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="bg-[#121212] p-3 border border-[#333] text-[11px] font-mono text-gray-300">
                  <strong className="text-amber-400 block mb-0.5">Control Access Equal Policy:</strong>
                  This user will immediately be granted full access to managing the Telegram Selling Bot, Broadcaster Cluster, Supplier APIs, Deposit Gateways, and AI Studio.
                </div>

                <div className="flex items-center justify-end space-x-3 pt-2 border-t border-[#383838]">
                  <button
                    type="button"
                    onClick={() => setShowAddUserModal(false)}
                    className="px-4 py-2 bg-[#262626] hover:bg-[#333] text-gray-300 font-mono text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-black font-mono font-bold text-xs cursor-pointer transition-colors"
                  >
                    + CREATE USER ACCOUNT
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

