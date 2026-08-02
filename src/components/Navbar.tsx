import React from 'react';
import {
  Bot,
  Radio,
  Network,
  Wallet,
  Sparkles,
  Settings,
  ShieldCheck,
  Cpu,
  Terminal,
  Crown,
  Users,
} from 'lucide-react';
import { ShopConfig, UserAccount } from '../types';

interface NavbarProps {
  shopConfig: ShopConfig;
  activeTab: 'selling-bot' | 'broadcasters' | 'supplier-apis' | 'deposit-wallets' | 'ai-studio' | 'settings';
  setActiveTab: (tab: 'selling-bot' | 'broadcasters' | 'supplier-apis' | 'deposit-wallets' | 'ai-studio' | 'settings') => void;
  announcerBotsCount: number;
  suppliersCount: number;
  activeUserAccount?: UserAccount;
}


export const Navbar: React.FC<NavbarProps> = ({
  shopConfig,
  activeTab,
  setActiveTab,
  announcerBotsCount,
  suppliersCount,
  activeUserAccount,
}) => {
  return (
    <header className="bg-[#141414] text-[#E4E3E0] border-b-2 border-[#141414]">
      {/* Top Technical Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between border-b border-[#262626] text-xs font-mono">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 bg-[#262626] px-2 py-0.5 border border-[#383838]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-bold tracking-wider text-emerald-400">HIGH_DENSITY v4.2</span>
          </div>
          <span className="text-[#A3A3A3] hidden sm:inline">SYS_STATUS: READY</span>
          <span className="text-[#666666] hidden md:inline">|</span>
          <span className="text-[#A3A3A3] hidden md:inline">CLUSTER_ID: #BOT-HUB-992</span>
        </div>

        <div className="flex items-center space-x-3">
          {/* Active User Account Badge */}
          {activeUserAccount && (
            <div
              onClick={() => setActiveTab('settings')}
              title="Click to manage User Accounts in Settings"
              className="flex items-center space-x-1.5 bg-[#262626] hover:bg-[#333] px-2.5 py-0.5 border border-amber-400/40 text-amber-300 cursor-pointer transition-colors"
            >
              {activeUserAccount.role === 'Admin' ? (
                <Crown className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Users className="w-3.5 h-3.5 text-cyan-400" />
              )}
              <span className="font-bold uppercase tracking-wider text-[11px]">
                {activeUserAccount.role}: {activeUserAccount.name.split(' ')[0]}
              </span>
            </div>
          )}

          <div className="flex items-center space-x-1.5 bg-[#262626] px-2 py-0.5 border border-[#383838]">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-cyan-400 font-bold uppercase hidden sm:inline">
              AI: {shopConfig.aiGateway?.activeProvider === 'gemini' ? 'GEMINI 2.5' : 'OPENAI COMPATIBLE'}
            </span>
          </div>

          <div className="flex items-center space-x-1.5 bg-[#262626] px-2 py-0.5 border border-[#383838] text-[#A3A3A3]">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">AUTH: SECURED</span>
          </div>
        </div>
      </div>

      {/* Main Title & Nav Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-0 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Terminal className="w-6 h-6 text-amber-400" />
            <h1 className="text-xl sm:text-2xl font-black font-mono tracking-tight text-white uppercase">
              {shopConfig.shopName}
            </h1>
            <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] font-mono font-bold px-1.5 py-0.5 uppercase">
              ADMIN CONTROL
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3] mt-0.5">
            Telegram Selling Bot • Broadcaster Cluster (10 Max) • Multi-Supplier API Curation
          </p>
        </div>

        {/* Industrial Square Tab Buttons */}
        <nav className="flex flex-wrap gap-1 md:gap-2">
          <button
            onClick={() => setActiveTab('selling-bot')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'selling-bot'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>1. Selling Bot</span>
          </button>

          <button
            onClick={() => setActiveTab('broadcasters')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'broadcasters'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Radio className="w-4 h-4 text-cyan-400" />
            <span>2. Broadcasters ({announcerBotsCount}/10)</span>
          </button>

          <button
            onClick={() => setActiveTab('supplier-apis')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'supplier-apis'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Network className="w-4 h-4 text-emerald-400" />
            <span>3. Supplier APIs ({suppliersCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('deposit-wallets')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'deposit-wallets'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Wallet className="w-4 h-4 text-purple-400" />
            <span>4. Crypto & UPI Wallets</span>
          </button>

          <button
            onClick={() => setActiveTab('ai-studio')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'ai-studio'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>5. AI Content</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center space-x-2 px-3.5 py-2.5 font-mono text-xs font-bold uppercase border-t-2 border-x-2 transition-all cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#E4E3E0] text-[#141414] border-[#E4E3E0] shadow-md'
                : 'bg-[#1C1C1C] text-[#A3A3A3] border-[#262626] hover:bg-[#262626] hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>6. Settings</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
