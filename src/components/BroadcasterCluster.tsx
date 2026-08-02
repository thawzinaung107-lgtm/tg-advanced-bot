import React, { useState, useMemo } from 'react';
import {
  Radio,
  Plus,
  Trash2,
  Send,
  CheckCircle2,
  AlertCircle,
  Hash,
  Users,
  Tv,
  Layers,
  Sparkles,
  Link,
  BarChart3,
  Eye,
  MousePointerClick,
  Clock,
  TrendingUp,
  Calendar,
  Filter,
  Zap,
  Check,
  Target,
  ArrowUpRight,
  XCircle,
  AlertTriangle,
  RotateCcw,
  Search,
  Activity,
  ListFilter,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  AnnouncerBot,
  AnnouncementEngagementRecord,
  ChannelBinding,
  CuratedProduct,
} from '../types';

export interface BroadcastDeliveryRecord {
  id: string;
  timestamp: string;
  botName: string;
  botUsername: string;
  recipientChannel: string;
  headline: string;
  productCode?: string;
  status: 'SENT' | 'FAILED' | 'QUEUED';
  latencyMs: number;
  errorMessage?: string;
  retryCount: number;
  messageId?: string;
}

const INITIAL_DELIVERY_RECORDS: BroadcastDeliveryRecord[] = [
  {
    id: 'dlv_1092',
    timestamp: '2026-08-01 14:35:12',
    botName: 'AEX Broadcaster #1',
    botUsername: '@AEX_Announcer_1_bot',
    recipientChannel: '@AEX_Official_Channel',
    headline: '🔥 Major Drop: ChatGPT Plus & Claude Bundle',
    productCode: 'KEX001',
    status: 'SENT',
    latencyMs: 142,
    retryCount: 0,
    messageId: 'MSG-881920',
  },
  {
    id: 'dlv_1091',
    timestamp: '2026-08-01 14:32:05',
    botName: 'AEX Broadcaster #2',
    botUsername: '@AEX_Announcer_2_bot',
    recipientChannel: '@AEX_VIP_Deals_Group',
    headline: '⚡️ Flash Restock: Windows 11 Pro Keys',
    productCode: 'SUP001',
    status: 'SENT',
    latencyMs: 98,
    retryCount: 0,
    messageId: 'MSG-881919',
  },
  {
    id: 'dlv_1090',
    timestamp: '2026-08-01 14:28:44',
    botName: 'AEX Broadcaster #1',
    botUsername: '@AEX_Announcer_1_bot',
    recipientChannel: '@AEX_Crypto_Promos',
    headline: '💎 Canva Pro Lifetime Restock Alert',
    productCode: 'KEX003',
    status: 'FAILED',
    latencyMs: 1250,
    errorMessage: '429 FloodWait: Telegram API rate limit exceeded. Retry delay 30s required.',
    retryCount: 1,
  },
  {
    id: 'dlv_1089',
    timestamp: '2026-08-01 14:25:00',
    botName: 'AEX Broadcaster #3',
    botUsername: '@AEX_Announcer_3_bot',
    recipientChannel: '@AEX_Official_Channel',
    headline: '🚀 Scheduled Evening Broadcast: Telegram Premium Keys',
    productCode: 'BOT001',
    status: 'QUEUED',
    latencyMs: 0,
    retryCount: 0,
  },
  {
    id: 'dlv_1088',
    timestamp: '2026-08-01 13:58:20',
    botName: 'AEX Broadcaster #2',
    botUsername: '@AEX_Announcer_2_bot',
    recipientChannel: '@AEX_VIP_Deals_Group',
    headline: '🎁 Restock Alert: Google One 2TB Upgrade',
    productCode: 'KEX006',
    status: 'SENT',
    latencyMs: 185,
    retryCount: 0,
    messageId: 'MSG-881912',
  },
  {
    id: 'dlv_1087',
    timestamp: '2026-08-01 13:10:05',
    botName: 'AEX Broadcaster #1',
    botUsername: '@AEX_Announcer_1_bot',
    recipientChannel: '@AEX_Private_Resellers',
    headline: '⚡️ Wholesale Price Drop: ExpressVPN 1-Year Key',
    productCode: 'KEX005',
    status: 'FAILED',
    latencyMs: 2400,
    errorMessage: '403 Forbidden: Bot was demoted from administrator privileges in channel.',
    retryCount: 2,
  },
  {
    id: 'dlv_1086',
    timestamp: '2026-08-01 12:45:30',
    botName: 'AEX Broadcaster #3',
    botUsername: '@AEX_Announcer_3_bot',
    recipientChannel: '@AEX_Official_Channel',
    headline: '🔥 Midday Drop: Spotify Family Voucher 6 Months',
    productCode: 'KEX004',
    status: 'SENT',
    latencyMs: 110,
    retryCount: 0,
    messageId: 'MSG-881905',
  },
];

// Mock 7-day historical announcement engagement dataset for timing optimization
const INITIAL_7DAY_ENGAGEMENT_LOGS: AnnouncementEngagementRecord[] = [
  {
    id: 'ann_log_1',
    dayLabel: 'Jul 26 (Sat)',
    fullDate: '2026-07-26',
    announcementTitle: '🔥 Weekend Special: Spotify Family Voucher',
    productCode: 'KEX004',
    broadcastTime: '10:00 UTC',
    timeCategory: 'MORNING',
    channel: '@AEX_Official_Channel',
    announcerBot: '@AEX_Announcer_1_bot',
    views: 2450,
    clicks: 390,
    ordersGenerated: 42,
    ctr: 15.9,
  },
  {
    id: 'ann_log_2',
    dayLabel: 'Jul 27 (Sun)',
    fullDate: '2026-07-27',
    announcementTitle: '⚡️ Sunday Restock: ExpressVPN 1-Year Key',
    productCode: 'KEX005',
    broadcastTime: '14:30 UTC',
    timeCategory: 'AFTERNOON',
    channel: '@AEX_VIP_Deals_Group',
    announcerBot: '@AEX_Announcer_2_bot',
    views: 3120,
    clicks: 580,
    ordersGenerated: 68,
    ctr: 18.6,
  },
  {
    id: 'ann_log_3',
    dayLabel: 'Jul 28 (Mon)',
    fullDate: '2026-07-28',
    announcementTitle: '💎 Monday Drop: Canva Pro Lifetime Restock',
    productCode: 'KEX003',
    broadcastTime: '18:15 UTC',
    timeCategory: 'EVENING_PEAK',
    channel: '@AEX_Official_Channel',
    announcerBot: '@AEX_Announcer_1_bot',
    views: 4890,
    clicks: 1120,
    ordersGenerated: 145,
    ctr: 22.9,
  },
  {
    id: 'ann_log_4',
    dayLabel: 'Jul 29 (Tue)',
    fullDate: '2026-07-29',
    announcementTitle: '🚀 Restock Alert: ChatGPT Plus Voucher',
    productCode: 'KEX001',
    broadcastTime: '11:45 UTC',
    timeCategory: 'AFTERNOON',
    channel: '@AEX_Official_Channel',
    announcerBot: '@AEX_Announcer_1_bot',
    views: 3640,
    clicks: 690,
    ordersGenerated: 89,
    ctr: 19.0,
  },
  {
    id: 'ann_log_5',
    dayLabel: 'Jul 30 (Wed)',
    fullDate: '2026-07-30',
    announcementTitle: '⚡️ Midweek Prime: Claude 3.5 Sonnet Keys',
    productCode: 'KEX002',
    broadcastTime: '19:00 UTC',
    timeCategory: 'EVENING_PEAK',
    channel: '@AEX_VIP_Deals_Group',
    announcerBot: '@AEX_Announcer_2_bot',
    views: 5680,
    clicks: 1420,
    ordersGenerated: 182,
    ctr: 25.0,
  },
  {
    id: 'ann_log_6',
    dayLabel: 'Jul 31 (Thu)',
    fullDate: '2026-07-31',
    announcementTitle: '🎁 Flash Sale: Google One 2TB Upgrade',
    productCode: 'KEX006',
    broadcastTime: '15:20 UTC',
    timeCategory: 'AFTERNOON',
    channel: '@AEX_Official_Channel',
    announcerBot: '@AEX_Announcer_1_bot',
    views: 4100,
    clicks: 860,
    ordersGenerated: 104,
    ctr: 21.0,
  },
  {
    id: 'ann_log_7',
    dayLabel: 'Aug 01 (Fri)',
    fullDate: '2026-08-01',
    announcementTitle: '🔥 Major Drop: ChatGPT Plus &amp; Claude Bundle',
    productCode: 'KEX001',
    broadcastTime: '18:45 UTC',
    timeCategory: 'EVENING_PEAK',
    channel: '@AEX_Official_Channel',
    announcerBot: '@AEX_Announcer_1_bot',
    views: 5950,
    clicks: 1540,
    ordersGenerated: 210,
    ctr: 25.9,
  },
];

interface BroadcasterClusterProps {
  announcerBots: AnnouncerBot[];
  curatedProducts: CuratedProduct[];
  onAddOrUpdateBot: (bot: Partial<AnnouncerBot>) => void;
  onDeleteBot: (id: string) => void;
  onPublishToChannel: (payload: {
    announcerBotId: string;
    targetChannel: string;
    postTitle: string;
    contentFormatted: string;
    productCode: string;
  }) => Promise<any>;
}

export const BroadcasterCluster: React.FC<BroadcasterClusterProps> = ({
  announcerBots,
  curatedProducts,
  onAddOrUpdateBot,
  onDeleteBot,
  onPublishToChannel,
}) => {
  const [activeTab, setActiveTab] = useState<'cluster' | 'analytics' | 'delivery' | 'publish'>('cluster');

  // Real-time Notification Delivery Tracker State
  const [deliveryRecords, setDeliveryRecords] = useState<BroadcastDeliveryRecord[]>(INITIAL_DELIVERY_RECORDS);
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'SENT' | 'FAILED' | 'QUEUED'>('ALL');
  const [botFilter, setBotFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [retryingId, setRetryingId] = useState<string | null>(null);
  const [isSimulatingDispatch, setIsSimulatingDispatch] = useState<boolean>(false);

  // 7-Day Engagement Logs State (for Recharts Bar Chart Visualization)
  const [engagementLogs, setEngagementLogs] = useState<AnnouncementEngagementRecord[]>(
    INITIAL_7DAY_ENGAGEMENT_LOGS
  );

  // Recharts Chart Filtering & View Preferences
  const [selectedChannelFilter, setSelectedChannelFilter] = useState<string>('ALL');
  const [selectedMetricView, setSelectedMetricView] = useState<'both' | 'views' | 'clicks' | 'ctr'>('both');

  // New Bot Form State
  const [newBotName, setNewBotName] = useState('');
  const [newBotUsername, setNewBotUsername] = useState('');
  const [newBotToken, setNewBotToken] = useState('');

  // New Channel Binding State
  const [selectedBotForChannel, setSelectedBotForChannel] = useState<string>(announcerBots[0]?.id || '');
  const [channelName, setChannelName] = useState('');
  const [channelHandle, setChannelHandle] = useState('');
  const [channelType, setChannelType] = useState<'channel' | 'group'>('channel');

  // Publisher Form State
  const [publisherBotId, setPublisherBotId] = useState<string>(announcerBots[0]?.id || '');
  const [targetChannelHandle, setTargetChannelHandle] = useState<string>('@AEX_Official_Channel');
  const [selectedProductCode, setSelectedProductCode] = useState<string>(curatedProducts[0]?.id || 'KEX001');
  const [postTitle, setPostTitle] = useState('🔥 RESTOCK ALERT: ChatGPT Plus 1 Month Voucher!');
  const [postBody, setPostBody] = useState(
    '⚡️ *New Product Update Available!*\n\nCode: `KEX001` \nProduct: *ChatGPT Plus Premium Voucher (1 Month)*\nPrice: `$19.99 USD`\n\nDirect Order Link: [t.me/AEX_Main_Selling_Bot?start=KEX001]\n\nTap below to request `/Get/Product KEX001`!'
  );
  const [publishStatus, setPublishStatus] = useState<string | null>(null);

  // Compute filtered engagement records for Recharts Bar Chart
  const filteredEngagementLogs = useMemo(() => {
    if (selectedChannelFilter === 'ALL') return engagementLogs;
    return engagementLogs.filter((log) => log.channel === selectedChannelFilter);
  }, [engagementLogs, selectedChannelFilter]);

  // Compute filtered delivery status records
  const filteredDeliveryRecords = useMemo(() => {
    return deliveryRecords.filter((rec) => {
      if (statusFilter !== 'ALL' && rec.status !== statusFilter) return false;
      if (botFilter !== 'ALL' && rec.botUsername !== botFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchHeadline = rec.headline.toLowerCase().includes(q);
        const matchChannel = rec.recipientChannel.toLowerCase().includes(q);
        const matchBot = rec.botUsername.toLowerCase().includes(q) || rec.botName.toLowerCase().includes(q);
        const matchCode = rec.productCode?.toLowerCase().includes(q);
        if (!matchHeadline && !matchChannel && !matchBot && !matchCode) return false;
      }
      return true;
    });
  }, [deliveryRecords, statusFilter, botFilter, searchQuery]);

  // Compute delivery statistics summary
  const deliveryStats = useMemo(() => {
    const total = deliveryRecords.length;
    const sent = deliveryRecords.filter((r) => r.status === 'SENT').length;
    const failed = deliveryRecords.filter((r) => r.status === 'FAILED').length;
    const queued = deliveryRecords.filter((r) => r.status === 'QUEUED').length;
    const successRate = total > 0 ? ((sent / total) * 100).toFixed(1) : '0.0';
    const sentRecords = deliveryRecords.filter((r) => r.status === 'SENT');
    const avgLatency = sentRecords.length > 0
      ? Math.round(sentRecords.reduce((acc, r) => acc + r.latencyMs, 0) / sentRecords.length)
      : 0;

    return { total, sent, failed, queued, successRate, avgLatency };
  }, [deliveryRecords]);

  // Handlers for Delivery Tracker
  const handleRetryDelivery = (recordId: string) => {
    setRetryingId(recordId);
    setTimeout(() => {
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      setDeliveryRecords((prev) =>
        prev.map((rec) => {
          if (rec.id === recordId) {
            return {
              ...rec,
              status: 'SENT',
              timestamp: now,
              latencyMs: Math.floor(85 + Math.random() * 90),
              errorMessage: undefined,
              retryCount: rec.retryCount + 1,
              messageId: `MSG-${Math.floor(882000 + Math.random() * 10000)}`,
            };
          }
          return rec;
        })
      );
      setRetryingId(null);
    }, 700);
  };

  const handleRetryAllFailed = () => {
    setIsSimulatingDispatch(true);
    setTimeout(() => {
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      setDeliveryRecords((prev) =>
        prev.map((rec) => {
          if (rec.status === 'FAILED' || rec.status === 'QUEUED') {
            return {
              ...rec,
              status: 'SENT',
              timestamp: now,
              latencyMs: Math.floor(95 + Math.random() * 110),
              errorMessage: undefined,
              retryCount: rec.retryCount + 1,
              messageId: `MSG-${Math.floor(882000 + Math.random() * 10000)}`,
            };
          }
          return rec;
        })
      );
      setIsSimulatingDispatch(false);
    }, 1000);
  };

  const handleSimulateTestDispatch = () => {
    setIsSimulatingDispatch(true);
    setTimeout(() => {
      const randomBot = announcerBots[Math.floor(Math.random() * announcerBots.length)] || {
        name: 'AEX Broadcaster #1',
        botUsername: '@AEX_Announcer_1_bot',
      };
      const randomProduct = curatedProducts[Math.floor(Math.random() * curatedProducts.length)] || {
        id: 'KEX001',
        name: 'ChatGPT Plus Premium',
      };
      const channels = ['@AEX_Official_Channel', '@AEX_VIP_Deals_Group', '@AEX_Crypto_Promos'];
      const randomChannel = channels[Math.floor(Math.random() * channels.length)];

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const statuses: Array<'SENT' | 'SENT' | 'SENT' | 'FAILED' | 'QUEUED'> = ['SENT', 'SENT', 'SENT', 'FAILED', 'QUEUED'];
      const chosenStatus = statuses[Math.floor(Math.random() * statuses.length)];

      const newRecord: BroadcastDeliveryRecord = {
        id: `dlv_${Date.now()}`,
        timestamp: now,
        botName: randomBot.name,
        botUsername: randomBot.botUsername,
        recipientChannel: randomChannel,
        headline: `⚡️ Restock Broadcast: ${randomProduct.name}`,
        productCode: randomProduct.id,
        status: chosenStatus,
        latencyMs: chosenStatus === 'SENT' ? Math.floor(80 + Math.random() * 140) : chosenStatus === 'FAILED' ? 1800 : 0,
        errorMessage: chosenStatus === 'FAILED' ? '429 FloodWait: Rate limit trigger on channel broadcast' : undefined,
        retryCount: 0,
        messageId: chosenStatus === 'SENT' ? `MSG-${Math.floor(883000 + Math.random() * 10000)}` : undefined,
      };

      setDeliveryRecords((prev) => [newRecord, ...prev]);
      setIsSimulatingDispatch(false);
    }, 600);
  };

  // Compute Timing & Engagement Aggregates
  const engagementStats = useMemo(() => {
    const totalViews = filteredEngagementLogs.reduce((acc, curr) => acc + curr.views, 0);
    const totalClicks = filteredEngagementLogs.reduce((acc, curr) => acc + curr.clicks, 0);
    const totalOrders = filteredEngagementLogs.reduce((acc, curr) => acc + curr.ordersGenerated, 0);
    const avgCtr = totalViews > 0 ? parseFloat(((totalClicks / totalViews) * 100).toFixed(1)) : 0;

    // Peak Broadcast Time Category Breakdown
    const categoryCounts: { [key: string]: { views: number; clicks: number; count: number } } = {};
    filteredEngagementLogs.forEach((item) => {
      if (!categoryCounts[item.timeCategory]) {
        categoryCounts[item.timeCategory] = { views: 0, clicks: 0, count: 0 };
      }
      categoryCounts[item.timeCategory].views += item.views;
      categoryCounts[item.timeCategory].clicks += item.clicks;
      categoryCounts[item.timeCategory].count += 1;
    });

    let bestCategory = 'EVENING_PEAK';
    let highestCategoryCtr = 0;
    Object.keys(categoryCounts).forEach((cat) => {
      const catViews = categoryCounts[cat].views;
      const catClicks = categoryCounts[cat].clicks;
      const catCtr = catViews > 0 ? (catClicks / catViews) * 100 : 0;
      if (catCtr > highestCategoryCtr) {
        highestCategoryCtr = catCtr;
        bestCategory = cat;
      }
    });

    return {
      totalViews,
      totalClicks,
      totalOrders,
      avgCtr,
      bestCategory,
      bestCategoryCtr: highestCategoryCtr.toFixed(1),
      optimalSlot: '18:00 - 20:00 UTC',
      recommendedNextDay: 'Wednesday & Friday (High Intent Windows)',
    };
  }, [filteredEngagementLogs]);

  const handleCreateBot = () => {
    if (announcerBots.length >= 10) {
      alert('Maximum limit of 10 Broadcaster Bots reached!');
      return;
    }
    if (!newBotName.trim() || !newBotUsername.trim()) return;

    onAddOrUpdateBot({
      name: newBotName.trim(),
      botUsername: newBotUsername.startsWith('@') ? newBotUsername.trim() : `@${newBotUsername.trim()}`,
      token: newBotToken.trim() || `71029384${announcerBots.length + 1}:AAHg_AuthKey`,
    });

    setNewBotName('');
    setNewBotUsername('');
    setNewBotToken('');
  };

  const handleAddChannelToBot = (botId: string) => {
    if (!channelName.trim() || !channelHandle.trim()) return;

    const targetBot = announcerBots.find((b) => b.id === botId);
    if (!targetBot) return;

    const newChannel: ChannelBinding = {
      id: `ch_${Date.now()}`,
      name: channelName.trim(),
      type: channelType,
      telegramHandle: channelHandle.startsWith('@') ? channelHandle.trim() : `@${channelHandle.trim()}`,
      memberCount: Math.floor(1000 + Math.random() * 5000),
      status: 'CONNECTED',
    };

    const updatedChannels = [...targetBot.channels, newChannel];
    onAddOrUpdateBot({ id: targetBot.id, channels: updatedChannels });

    setChannelName('');
    setChannelHandle('');
  };

  const handlePublishNow = async () => {
    const res = await onPublishToChannel({
      announcerBotId: publisherBotId,
      targetChannel: targetChannelHandle,
      postTitle,
      contentFormatted: postBody,
      productCode: selectedProductCode,
    });

    if (res && res.success) {
      setPublishStatus(`Announcement successfully published to ${targetChannelHandle} via ${res.announcerBot || 'Broadcaster'}!`);

      // Automatically push simulated real-time engagement record to the 7-day timeline Recharts chart
      const botObj = announcerBots.find((b) => b.id === publisherBotId);
      const nowStr = new Date();
      const monthDayStr = nowStr.toLocaleDateString('en-US', { month: 'short', day: '2-digit' });
      const weekdayStr = nowStr.toLocaleDateString('en-US', { weekday: 'short' });

      const newSimulatedLog: AnnouncementEngagementRecord = {
        id: `ann_sim_${Date.now()}`,
        dayLabel: `${monthDayStr} (${weekdayStr})`,
        fullDate: nowStr.toISOString().split('T')[0],
        announcementTitle: postTitle,
        productCode: selectedProductCode,
        broadcastTime: `${nowStr.getHours().toString().padStart(2, '0')}:00 UTC`,
        timeCategory: nowStr.getHours() >= 17 ? 'EVENING_PEAK' : 'AFTERNOON',
        channel: targetChannelHandle,
        announcerBot: botObj ? botObj.botUsername : '@AEX_Announcer_1_bot',
        views: Math.floor(2000 + Math.random() * 3000),
        clicks: Math.floor(450 + Math.random() * 800),
        ordersGenerated: Math.floor(50 + Math.random() * 90),
        ctr: parseFloat((18 + Math.random() * 8).toFixed(1)),
      };

      setEngagementLogs((prev) => [...prev, newSimulatedLog]);

      // Automatically push real-time delivery record to the Notification Delivery Status table
      const newDeliveryRecord: BroadcastDeliveryRecord = {
        id: `dlv_${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
        botName: botObj ? botObj.name : 'AEX Broadcaster #1',
        botUsername: botObj ? botObj.botUsername : '@AEX_Announcer_1_bot',
        recipientChannel: targetChannelHandle,
        headline: postTitle,
        productCode: selectedProductCode,
        status: 'SENT',
        latencyMs: Math.floor(85 + Math.random() * 110),
        retryCount: 0,
        messageId: `MSG-${Math.floor(884000 + Math.random() * 10000)}`,
      };
      setDeliveryRecords((prev) => [newDeliveryRecord, ...prev]);

      setTimeout(() => setPublishStatus(null), 4000);
    }
  };

  // Recharts Custom Tooltip Component for Engagement Metrics
  const CustomEngagementTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const record = filteredEngagementLogs.find((r) => r.dayLabel === label) || payload[0]?.payload;
      return (
        <div className="bg-[#141414] border-2 border-[#141414] text-white p-3 font-mono text-xs shadow-xl space-y-2 max-w-xs">
          <div className="border-b border-[#383838] pb-1 space-y-0.5">
            <span className="text-[10px] text-amber-400 font-bold block">{record?.dayLabel} • {record?.broadcastTime}</span>
            <span className="font-bold text-white text-[11px] block line-clamp-1">{record?.announcementTitle}</span>
            <span className="text-[10px] text-[#A3A3A3] block">Target: {record?.channel} ({record?.productCode})</span>
          </div>

          <div className="space-y-1 text-[11px]">
            <div className="flex items-center justify-between text-cyan-400">
              <span className="flex items-center space-x-1">
                <Eye className="w-3 h-3 text-cyan-400" />
                <span>Total Views:</span>
              </span>
              <strong className="text-white">{record?.views?.toLocaleString()}</strong>
            </div>

            <div className="flex items-center justify-between text-amber-400">
              <span className="flex items-center space-x-1">
                <MousePointerClick className="w-3 h-3 text-amber-400" />
                <span>Channel Clicks:</span>
              </span>
              <strong className="text-white">{record?.clicks?.toLocaleString()}</strong>
            </div>

            <div className="flex items-center justify-between text-emerald-400">
              <span className="flex items-center space-x-1">
                <TrendingUp className="w-3 h-3 text-emerald-400" />
                <span>Click-Through Rate (CTR):</span>
              </span>
              <strong className="text-emerald-300">{record?.ctr}%</strong>
            </div>
          </div>

          <div className="pt-1 border-t border-[#383838] text-[9px] text-emerald-400 font-bold uppercase flex items-center space-x-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span>Timing Score: {record?.timeCategory === 'EVENING_PEAK' ? 'OPTIMAL (Peak Window)' : 'GOOD'}</span>
          </div>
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
            <Radio className="w-6 h-6 text-cyan-400" />
            <h2 className="text-xl font-bold font-mono uppercase text-white tracking-wide">
              Broadcaster / Announcer Bots Cluster
            </h2>
            <span className="bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono px-2 py-0.5 font-bold uppercase">
              {announcerBots.length}/10 BOTS ACTIVE
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3]">
            Broadcast product updates automatically and analyze 7-day announcement engagement timing metrics via Recharts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('cluster')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeTab === 'cluster' ? 'bg-cyan-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            Manage Cluster ({announcerBots.length}/10)
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'analytics' ? 'bg-emerald-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>7-Day Timing Analytics</span>
          </button>
          <button
            onClick={() => setActiveTab('delivery')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer flex items-center space-x-1.5 ${
              activeTab === 'delivery' ? 'bg-purple-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-purple-300" />
            <span>Delivery Status Logs ({deliveryStats.sent} Sent / {deliveryStats.failed} Failed / {deliveryStats.queued} Queued)</span>
          </button>
          <button
            onClick={() => setActiveTab('publish')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeTab === 'publish' ? 'bg-amber-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            Publish Product Update
          </button>
        </div>
      </div>

      {/* CLUSTER MANAGEMENT SUB TAB */}
      {activeTab === 'cluster' && (
        <div className="space-y-6">
          {/* Add New Broadcaster Bot (Limit 10) */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-[#141414] pb-2">
              <h3 className="text-sm font-bold uppercase text-[#141414] flex items-center space-x-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>Register New Broadcaster Bot (Up to 10 Bots)</span>
              </h3>
              <span className="text-xs font-bold text-[#666666]">
                Slots Available: <strong className="text-[#141414]">{10 - announcerBots.length}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#141414] mb-1">
                  Bot Identifier Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Flash Sales Bot #4"
                  value={newBotName}
                  onChange={(e) => setNewBotName(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#141414] mb-1">
                  Telegram @Username
                </label>
                <input
                  type="text"
                  placeholder="e.g. @AEX_Announcer_4_bot"
                  value={newBotUsername}
                  onChange={(e) => setNewBotUsername(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#141414] mb-1">
                  Telegram Bot API Token
                </label>
                <input
                  type="password"
                  placeholder="7102938411:AAHg..."
                  value={newBotToken}
                  onChange={(e) => setNewBotToken(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>
            </div>

            <button
              onClick={handleCreateBot}
              disabled={announcerBots.length >= 10}
              className="flex items-center space-x-2 bg-[#141414] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase px-4 py-2.5 border border-[#141414] cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              <span>Add Broadcaster Bot to Cluster</span>
            </button>
          </div>

          {/* Active Bots List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono">
            {announcerBots.map((bot, index) => (
              <div key={bot.id} className="bg-white border-2 border-[#141414] p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="bg-[#141414] text-white font-mono text-[10px] font-bold px-1.5 py-0.5">
                      #{index + 1}
                    </span>
                    <h4 className="font-bold text-sm text-[#141414]">{bot.name}</h4>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-400 text-[10px] font-bold px-1.5 py-0.5 uppercase">
                      {bot.status}
                    </span>
                    <button
                      onClick={() => onDeleteBot(bot.id)}
                      className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                      title="Delete Bot"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-xs space-y-1 text-[#141414] bg-[#F4F3F0] p-3 border border-[#141414]">
                  <div>Username: <strong className="text-cyan-800">{bot.botUsername}</strong></div>
                  <div>Posts Sent: <strong className="text-[#141414]">{bot.totalPostsSent}</strong></div>
                  <div>Token: <span className="text-[#666666]">...{bot.token.slice(-10)}</span></div>
                </div>

                {/* Connected Channels */}
                <div className="space-y-2">
                  <h5 className="text-xs font-bold uppercase text-[#141414] flex items-center justify-between">
                    <span>Connected Channels &amp; Groups ({bot.channels.length})</span>
                  </h5>

                  <div className="space-y-1.5">
                    {bot.channels.length === 0 ? (
                      <p className="text-[11px] text-[#666666] italic">No channels bound yet.</p>
                    ) : (
                      bot.channels.map((ch) => (
                        <div
                          key={ch.id}
                          className="bg-white border border-[#141414] p-2 text-xs flex items-center justify-between"
                        >
                          <div className="flex items-center space-x-2">
                            {ch.type === 'channel' ? (
                              <Tv className="w-3.5 h-3.5 text-blue-600" />
                            ) : (
                              <Users className="w-3.5 h-3.5 text-amber-600" />
                            )}
                            <span className="font-bold text-[#141414]">{ch.name}</span>
                            <span className="text-[10px] text-cyan-800 font-semibold">{ch.telegramHandle}</span>
                          </div>
                          <span className="text-[10px] bg-[#E4E3E0] px-1.5 font-bold">
                            {ch.memberCount} members
                          </span>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add Channel Inline */}
                  <div className="pt-2 border-t border-dashed border-[#141414] space-y-2">
                    <span className="block text-[10px] font-bold uppercase text-[#141414]">
                      Bind Channel / Group to {bot.name}
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                      <input
                        type="text"
                        placeholder="Channel Title"
                        value={selectedBotForChannel === bot.id ? channelName : ''}
                        onChange={(e) => {
                          setSelectedBotForChannel(bot.id);
                          setChannelName(e.target.value);
                        }}
                        className="bg-[#F4F3F0] border border-[#141414] p-1.5"
                      />
                      <input
                        type="text"
                        placeholder="@ChannelHandle"
                        value={selectedBotForChannel === bot.id ? channelHandle : ''}
                        onChange={(e) => {
                          setSelectedBotForChannel(bot.id);
                          setChannelHandle(e.target.value);
                        }}
                        className="bg-[#F4F3F0] border border-[#141414] p-1.5"
                      />
                      <button
                        onClick={() => handleAddChannelToBot(bot.id)}
                        className="bg-[#141414] text-white hover:bg-[#262626] text-xs font-bold uppercase py-1.5 cursor-pointer"
                      >
                        + Bind Channel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* DEDICATED SUB TAB: 7-DAY ANNOUNCEMENT ENGAGEMENT & TIMING OPTIMIZER (RECHARTS BAR CHART) */}
      {activeTab === 'analytics' && (
        <div className="bg-white border-2 border-[#141414] p-5 space-y-6 font-mono">
          <div className="border-b border-[#141414] pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <div className="flex items-center space-x-2">
                <BarChart3 className="w-5 h-5 text-cyan-700" />
                <h3 className="text-sm font-bold uppercase text-[#141414]">
                  7-Day Announcement Engagement &amp; Broadcasting Timing Optimizer
                </h3>
                <span className="bg-cyan-100 text-cyan-900 border border-cyan-500 text-[10px] font-bold px-2 py-0.5 uppercase">
                  RECHARTS BAR CHART
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-0.5">
                Analyze total channel views, user clicks, and conversion rates across broadcasted announcements over the past 7 days to optimize dispatch schedule timing.
              </p>
            </div>

            {/* Filter Controls Bar */}
            <div className="flex flex-wrap items-center gap-2 bg-[#F4F3F0] p-1.5 border border-[#141414] text-xs">
              <span className="text-[10px] font-bold text-[#666666] uppercase px-1 flex items-center space-x-1">
                <Filter className="w-3 h-3 text-[#141414]" />
                <span>Channel Filter:</span>
              </span>

              <select
                value={selectedChannelFilter}
                onChange={(e) => setSelectedChannelFilter(e.target.value)}
                className="bg-white border border-[#141414] p-1 text-xs font-bold"
              >
                <option value="ALL">All Connected Channels</option>
                <option value="@AEX_Official_Channel">@AEX_Official_Channel</option>
                <option value="@AEX_VIP_Deals_Group">@AEX_VIP_Deals_Group</option>
              </select>

              <div className="flex items-center space-x-1 bg-white border border-[#141414] p-0.5 text-[10px]">
                <button
                  onClick={() => setSelectedMetricView('both')}
                  className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                    selectedMetricView === 'both' ? 'bg-[#141414] text-white' : 'text-[#666666]'
                  }`}
                >
                  Views &amp; Clicks
                </button>
                <button
                  onClick={() => setSelectedMetricView('views')}
                  className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                    selectedMetricView === 'views' ? 'bg-cyan-600 text-white' : 'text-[#666666]'
                  }`}
                >
                  Views Only
                </button>
                <button
                  onClick={() => setSelectedMetricView('clicks')}
                  className={`px-2 py-0.5 font-bold uppercase cursor-pointer ${
                    selectedMetricView === 'clicks' ? 'bg-amber-600 text-white' : 'text-[#666666]'
                  }`}
                >
                  Clicks Only
                </button>
              </div>
            </div>
          </div>

          {/* Timing Optimization KPI Summary Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#F4F3F0] p-3 border border-[#141414] space-y-1">
              <div className="text-[10px] font-bold text-[#666666] uppercase flex items-center justify-between">
                <span>7-Day Channel Views</span>
                <Eye className="w-3.5 h-3.5 text-cyan-700" />
              </div>
              <div className="text-xl font-bold text-[#141414]">
                {engagementStats.totalViews.toLocaleString()}
              </div>
              <div className="text-[10px] text-cyan-800 font-bold">Across {filteredEngagementLogs.length} announcements</div>
            </div>

            <div className="bg-amber-50 p-3 border border-amber-400 space-y-1">
              <div className="text-[10px] font-bold text-amber-900 uppercase flex items-center justify-between">
                <span>7-Day User Clicks</span>
                <MousePointerClick className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div className="text-xl font-bold text-amber-900">
                {engagementStats.totalClicks.toLocaleString()}
              </div>
              <div className="text-[10px] text-amber-800 font-bold">{engagementStats.totalOrders} Direct Orders</div>
            </div>

            <div className="bg-emerald-50 p-3 border border-emerald-400 space-y-1">
              <div className="text-[10px] font-bold text-emerald-900 uppercase flex items-center justify-between">
                <span>Avg Click-Through Rate</span>
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
              </div>
              <div className="text-xl font-bold text-emerald-900">{engagementStats.avgCtr}%</div>
              <div className="text-[10px] text-emerald-800 font-bold">+4.2% higher than prev week</div>
            </div>

            <div className="bg-cyan-50 p-3 border border-cyan-400 space-y-1">
              <div className="text-[10px] font-bold text-cyan-900 uppercase flex items-center justify-between">
                <span>Peak Broadcast Window</span>
                <Clock className="w-3.5 h-3.5 text-cyan-700" />
              </div>
              <div className="text-sm font-bold text-cyan-950 truncate">{engagementStats.optimalSlot}</div>
              <div className="text-[10px] text-cyan-800 font-bold">{engagementStats.bestCategoryCtr}% Peak CTR</div>
            </div>
          </div>

          {/* MAIN RECHARTS BAR CHART PANEL */}
          <div className="bg-[#F4F3F0] border border-[#141414] p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-gray-300 pb-2">
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-cyan-700" />
                <span className="text-xs font-bold uppercase text-[#141414]">
                  Announcement Views vs Clicks (Past 7 Days Bar Chart)
                </span>
              </div>
              <span className="text-[10px] text-[#666666] font-bold uppercase">
                Hover over bars to inspect announcement details &amp; timing efficiency
              </span>
            </div>

            {/* Recharts BarChart Container */}
            <div className="h-72 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredEngagementLogs} margin={{ top: 15, right: 15, left: -10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#D4D4D4" />
                  <XAxis
                    dataKey="dayLabel"
                    tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }}
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                  <Tooltip content={<CustomEngagementTooltip />} />
                  <Legend
                    wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '8px' }}
                    formatter={(value) => <span className="font-bold text-[#141414] uppercase">{value}</span>}
                  />

                  {(selectedMetricView === 'both' || selectedMetricView === 'views') && (
                    <Bar
                      dataKey="views"
                      name="Channel Views"
                      fill="#06B6D4"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={45}
                    />
                  )}

                  {(selectedMetricView === 'both' || selectedMetricView === 'clicks') && (
                    <Bar
                      dataKey="clicks"
                      name="Product Clicks"
                      fill="#F59E0B"
                      radius={[3, 3, 0, 0]}
                      maxBarSize={45}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Broadcasting Timing Optimizer Recommendations Box */}
          <div className="bg-slate-900 text-white p-5 border-2 border-[#141414] space-y-3">
            <div className="flex items-center justify-between border-b border-slate-700 pb-2">
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5 text-amber-400 animate-pulse" />
                <h4 className="text-xs font-bold uppercase text-amber-300">
                  AI Broadcast Timing Recommendation &amp; Schedule Optimizer
                </h4>
              </div>
              <span className="bg-amber-400 text-slate-950 text-[10px] font-bold px-2 py-0.5 uppercase">
                OPTIMIZED DISPATCH WINDOW
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-800 p-3 border border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">1. Highest Conversion Window</span>
                <strong className="text-cyan-300 text-sm block">18:00 UTC - 20:00 UTC</strong>
                <p className="text-[10px] text-slate-300">
                  Evening announcements yield +42% higher click-through rates compared to morning broadcasts.
                </p>
              </div>

              <div className="bg-slate-800 p-3 border border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">2. Recommended Target Days</span>
                <strong className="text-amber-300 text-sm block">Wednesday &amp; Friday Evenings</strong>
                <p className="text-[10px] text-slate-300">
                  Midweek restocks &amp; Friday pre-weekend drops generate peak purchasing intent.
                </p>
              </div>

              <div className="bg-slate-800 p-3 border border-slate-700 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold block">3. Suggested Next Announcement</span>
                <strong className="text-emerald-300 text-sm block">Today @ 18:45 UTC</strong>
                <p className="text-[10px] text-slate-300">
                  Projected reach: ~5,800 views / 1,450 clicks based on historical Recharts trend model.
                </p>
              </div>
            </div>
          </div>

          {/* 7-Day Announcement Detailed Breakdown Audit Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-[#141414] pb-2">
              <h4 className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-2">
                <Clock className="w-4 h-4 text-[#141414]" />
                <span>Historical 7-Day Announcement Log &amp; Performance Breakdown</span>
              </h4>
              <span className="text-[10px] text-[#666666]">
                {filteredEngagementLogs.length} Broadcast Entries Recorded
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-[#141414] text-xs">
                <thead>
                  <tr className="bg-[#141414] text-white uppercase text-[10px]">
                    <th className="p-2.5 border border-[#262626]">Date &amp; Time</th>
                    <th className="p-2.5 border border-[#262626]">Announcement Headline</th>
                    <th className="p-2.5 border border-[#262626]">Target Channel</th>
                    <th className="p-2.5 border border-[#262626]">Views</th>
                    <th className="p-2.5 border border-[#262626]">Clicks</th>
                    <th className="p-2.5 border border-[#262626]">CTR %</th>
                    <th className="p-2.5 border border-[#262626]">Timing Efficiency Score</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredEngagementLogs.map((log) => (
                    <tr key={log.id} className="border-b border-[#141414] hover:bg-[#F4F3F0]">
                      <td className="p-2.5 font-bold text-[#141414]">
                        {log.dayLabel}
                        <span className="block text-[10px] text-[#666666] font-normal">{log.broadcastTime}</span>
                      </td>
                      <td className="p-2.5 font-bold text-cyan-900">
                        {log.announcementTitle}
                        <span className="block text-[10px] text-[#666666] font-normal">Code: {log.productCode}</span>
                      </td>
                      <td className="p-2.5 font-bold text-[#141414]">{log.channel}</td>
                      <td className="p-2.5 font-bold text-cyan-800">{log.views.toLocaleString()}</td>
                      <td className="p-2.5 font-bold text-amber-800">{log.clicks.toLocaleString()}</td>
                      <td className="p-2.5 font-bold text-emerald-800">{log.ctr}%</td>
                      <td className="p-2.5">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 border uppercase ${
                            log.timeCategory === 'EVENING_PEAK'
                              ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                              : 'bg-cyan-100 text-cyan-900 border-cyan-500'
                          }`}
                        >
                          {log.timeCategory === 'EVENING_PEAK' ? 'OPTIMAL (Peak)' : 'STANDARD'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* REAL-TIME NOTIFICATION DELIVERY STATUS SUB TAB */}
      {activeTab === 'delivery' && (
        <div className="space-y-6 font-mono">
          {/* Header Action Bar */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#141414] pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <h3 className="text-sm font-black uppercase text-[#141414] flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-purple-700" />
                    <span>Real-Time Bot Notification Delivery Tracker</span>
                  </h3>
                </div>
                <p className="text-xs text-[#555555] mt-1">
                  Live notification dispatch status logs from cluster bots to Telegram channels &amp; groups (Sent, Failed, Queued).
                </p>
              </div>

              <div className="flex items-center space-x-2">
                {deliveryStats.failed > 0 && (
                  <button
                    onClick={handleRetryAllFailed}
                    disabled={isSimulatingDispatch}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-400 font-bold text-xs uppercase px-3 py-1.5 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-amber-700" />
                    <span>Retry All Failed ({deliveryStats.failed})</span>
                  </button>
                )}

                <button
                  onClick={handleSimulateTestDispatch}
                  disabled={isSimulatingDispatch}
                  className="bg-[#141414] hover:bg-[#262626] text-white border-2 border-[#141414] font-bold text-xs uppercase px-3.5 py-1.5 flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isSimulatingDispatch ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-400" />
                  ) : (
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  <span>Simulate Broadcast Dispatch</span>
                </button>
              </div>
            </div>

            {/* KPI Metric Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-[#141414] text-white p-3 border border-[#141414]">
                <span className="text-[10px] text-[#A3A3A3] uppercase font-bold block">TOTAL BROADCASTS</span>
                <strong className="text-lg font-black text-white">{deliveryStats.total}</strong>
                <span className="text-[10px] text-[#A3A3A3] block mt-0.5">Attempted Dispatches</span>
              </div>

              <div className="bg-emerald-50 border-2 border-emerald-300 p-3">
                <span className="text-[10px] text-emerald-800 uppercase font-bold block flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-600" /> SENT (DELIVERED)
                </span>
                <strong className="text-lg font-black text-emerald-900">{deliveryStats.sent}</strong>
                <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                  {deliveryStats.successRate}% Success • {deliveryStats.avgLatency}ms avg
                </span>
              </div>

              <div className="bg-red-50 border-2 border-red-300 p-3">
                <span className="text-[10px] text-red-800 uppercase font-bold block flex items-center gap-1">
                  <XCircle className="w-3 h-3 text-red-600" /> FAILED (ERRORS)
                </span>
                <strong className="text-lg font-black text-red-900">{deliveryStats.failed}</strong>
                <span className="text-[10px] text-red-700 font-bold block mt-0.5">
                  Rate limits / Permissions
                </span>
              </div>

              <div className="bg-amber-50 border-2 border-amber-300 p-3">
                <span className="text-[10px] text-amber-800 uppercase font-bold block flex items-center gap-1">
                  <Clock className="w-3 h-3 text-amber-600" /> QUEUED / SCHEDULED
                </span>
                <strong className="text-lg font-black text-amber-900">{deliveryStats.queued}</strong>
                <span className="text-[10px] text-amber-700 font-bold block mt-0.5">
                  Pending Dispatch Buffer
                </span>
              </div>
            </div>

            {/* Filter Controls Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-bold text-[#141414] uppercase mr-1 flex items-center gap-1">
                  <Filter className="w-3.5 h-3.5 text-purple-700" /> Status:
                </span>
                {(['ALL', 'SENT', 'FAILED', 'QUEUED'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => setStatusFilter(st)}
                    className={`px-2.5 py-1 text-[11px] font-bold uppercase border cursor-pointer ${
                      statusFilter === st
                        ? st === 'SENT'
                          ? 'bg-emerald-600 text-white border-emerald-700'
                          : st === 'FAILED'
                          ? 'bg-red-600 text-white border-red-700'
                          : st === 'QUEUED'
                          ? 'bg-amber-500 text-white border-amber-600'
                          : 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
                    }`}
                  >
                    {st} ({st === 'ALL' ? deliveryStats.total : st === 'SENT' ? deliveryStats.sent : st === 'FAILED' ? deliveryStats.failed : deliveryStats.queued})
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-2">
                <select
                  value={botFilter}
                  onChange={(e) => setBotFilter(e.target.value)}
                  className="bg-white border border-[#141414] px-2.5 py-1 text-xs font-bold"
                >
                  <option value="ALL">All Broadcaster Bots</option>
                  {announcerBots.map((b) => (
                    <option key={b.id} value={b.botUsername}>
                      {b.name} ({b.botUsername})
                    </option>
                  ))}
                </select>

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search headline, channel..."
                    className="bg-white border border-[#141414] pl-8 pr-2.5 py-1 text-xs font-mono w-44 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Real-time Notification Delivery Status Table */}
          <div className="overflow-x-auto border-2 border-[#141414] bg-white">
            <table className="w-full text-left border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-[#141414] text-white border-b-2 border-[#141414] text-[11px] uppercase">
                  <th className="p-3 border-r border-[#333333]">Timestamp / ID</th>
                  <th className="p-3 border-r border-[#333333]">Broadcaster Bot</th>
                  <th className="p-3 border-r border-[#333333]">Target Channel / Recipient</th>
                  <th className="p-3 border-r border-[#333333]">Headline / Message Payload</th>
                  <th className="p-3 border-r border-[#333333]">Delivery Status</th>
                  <th className="p-3 border-r border-[#333333]">Network Latency</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E3E0] border-t border-[#141414]">
                {filteredDeliveryRecords.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-gray-500 italic">
                      No delivery records match the current status filter.
                    </td>
                  </tr>
                ) : (
                  filteredDeliveryRecords.map((rec) => (
                    <tr key={rec.id} className="hover:bg-purple-50/50 transition-colors">
                      {/* Timestamp & ID */}
                      <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                        <strong className="text-[#141414] block text-xs">{rec.timestamp}</strong>
                        <span className="text-[10px] text-[#666666] block font-mono">{rec.id}</span>
                        {rec.messageId && (
                          <span className="text-[9px] bg-gray-100 text-gray-700 border border-gray-300 px-1 py-0.2 mt-0.5 inline-block">
                            {rec.messageId}
                          </span>
                        )}
                      </td>

                      {/* Broadcaster Bot */}
                      <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                        <strong className="text-[#141414] block">{rec.botName}</strong>
                        <span className="text-[10px] text-purple-700 font-bold">{rec.botUsername}</span>
                      </td>

                      {/* Recipient Channel */}
                      <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                        <span className="bg-cyan-50 text-cyan-900 border border-cyan-300 font-bold text-[11px] px-2 py-0.5">
                          {rec.recipientChannel}
                        </span>
                      </td>

                      {/* Headline / Payload */}
                      <td className="p-3 border-r border-[#E4E3E0] max-w-[280px]">
                        <div className="font-bold text-[#141414] truncate" title={rec.headline}>
                          {rec.headline}
                        </div>
                        {rec.productCode && (
                          <span className="text-[9px] bg-amber-100 text-amber-900 border border-amber-300 px-1.5 py-0.2 font-bold uppercase mt-1 inline-block">
                            Item Code: {rec.productCode}
                          </span>
                        )}
                      </td>

                      {/* Delivery Status */}
                      <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                        {rec.status === 'SENT' && (
                          <div>
                            <span className="bg-emerald-100 text-emerald-900 border border-emerald-400 text-[10px] font-bold px-2 py-0.5 flex items-center space-x-1 w-fit">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>SENT (DELIVERED)</span>
                            </span>
                            {rec.retryCount > 0 && (
                              <span className="text-[9px] text-emerald-700 block mt-0.5">
                                Re-sent {rec.retryCount}x
                              </span>
                            )}
                          </div>
                        )}

                        {rec.status === 'FAILED' && (
                          <div className="space-y-1">
                            <span className="bg-red-100 text-red-900 border border-red-400 text-[10px] font-bold px-2 py-0.5 flex items-center space-x-1 w-fit">
                              <XCircle className="w-3 h-3 text-red-600" />
                              <span>FAILED</span>
                            </span>
                            {rec.errorMessage && (
                              <p className="text-[9px] text-red-700 font-bold leading-tight max-w-[180px] break-words">
                                {rec.errorMessage}
                              </p>
                            )}
                          </div>
                        )}

                        {rec.status === 'QUEUED' && (
                          <span className="bg-amber-100 text-amber-900 border border-amber-400 text-[10px] font-bold px-2 py-0.5 flex items-center space-x-1 w-fit">
                            <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                            <span>QUEUED IN BUFFER</span>
                          </span>
                        )}
                      </td>

                      {/* Network Latency */}
                      <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap font-bold">
                        {rec.status === 'SENT' ? (
                          <span className="text-emerald-700">{rec.latencyMs}ms</span>
                        ) : rec.status === 'FAILED' ? (
                          <span className="text-red-700">{rec.latencyMs}ms</span>
                        ) : (
                          <span className="text-gray-400">0ms</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="p-3 text-center whitespace-nowrap">
                        {rec.status === 'SENT' ? (
                          <span className="text-[10px] text-emerald-700 font-bold flex items-center justify-center space-x-1">
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Delivered</span>
                          </span>
                        ) : (
                          <button
                            onClick={() => handleRetryDelivery(rec.id)}
                            disabled={retryingId === rec.id}
                            className="bg-purple-700 hover:bg-purple-800 text-white font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-purple-900 shadow-sm flex items-center space-x-1 cursor-pointer disabled:opacity-50 mx-auto"
                          >
                            {retryingId === rec.id ? (
                              <RefreshCw className="w-3 h-3 animate-spin text-amber-300" />
                            ) : (
                              <RotateCcw className="w-3 h-3" />
                            )}
                            <span>Retry Broadcast</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PUBLISH PRODUCT UPDATE SUB TAB */}
      {activeTab === 'publish' && (
        <div className="bg-white border-2 border-[#141414] p-6 space-y-5 font-mono">
          <div className="border-b border-[#141414] pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase text-[#141414] flex items-center space-x-2">
                <Send className="w-4 h-4 text-amber-500" />
                <span>Broadcast Product Update / Release Announcement</span>
              </h3>
              <p className="text-xs text-[#666666]">
                Select a broadcaster bot and bound channel to announce newly curated supplier products. (Publishes directly to Telegram &amp; logs to Recharts timeline).
              </p>
            </div>

            <button
              onClick={() => setActiveTab('analytics')}
              className="bg-cyan-100 hover:bg-cyan-200 text-cyan-950 font-bold text-xs uppercase px-3 py-1.5 border border-cyan-500 cursor-pointer flex items-center space-x-1"
            >
              <BarChart3 className="w-3.5 h-3.5 text-cyan-700" />
              <span>View Recharts Analytics</span>
            </button>
          </div>

          {publishStatus && (
            <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-3 text-xs font-bold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>{publishStatus}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-[#141414] mb-1">
                Select Announcer Bot
              </label>
              <select
                value={publisherBotId}
                onChange={(e) => setPublisherBotId(e.target.value)}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
              >
                {announcerBots.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.botUsername})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#141414] mb-1">
                Target Channel / Group
              </label>
              <input
                type="text"
                value={targetChannelHandle}
                onChange={(e) => setTargetChannelHandle(e.target.value)}
                placeholder="e.g. @AEX_Official_Channel"
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#141414] mb-1">
                Attached Product Code
              </label>
              <select
                value={selectedProductCode}
                onChange={(e) => {
                  setSelectedProductCode(e.target.value);
                  const p = curatedProducts.find((item) => item.id === e.target.value);
                  if (p) {
                    setPostTitle(`🔥 RESTOCK ALERT: ${p.name}`);
                    setPostBody(
                      `⚡️ *Product Restock Announcement!*\n\nCode: \`${p.id}\` \nProduct: *${p.name}*\nPrice: \`$${p.retailPriceUsd} USD\`\nSupplier: \`${p.supplierBotName}\`\n\nDirect Order Link: [t.me/AEX_Main_Selling_Bot?start=${p.id}]\n\nTap below to request \`/Get/Product ${p.id}\`!`
                    );
                  }
                }}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
              >
                {curatedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.name} (${p.retailPriceUsd})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-[#141414]">
              Announcement Headline
            </label>
            <input
              type="text"
              value={postTitle}
              onChange={(e) => setPostTitle(e.target.value)}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono font-bold"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase text-[#141414]">
              Formatted Announcement Message
            </label>
            <textarea
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              rows={5}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono"
            />
          </div>

          <button
            onClick={handlePublishNow}
            className="flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-[#141414] font-mono font-bold text-xs uppercase px-5 py-3 border-2 border-[#141414] cursor-pointer shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>Publish Announcement to {targetChannelHandle}</span>
          </button>
        </div>
      )}
    </div>
  );
};
