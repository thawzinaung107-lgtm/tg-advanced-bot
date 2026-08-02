import React, { useState, useEffect } from 'react';
import {
  Bot,
  Send,
  Plus,
  Trash2,
  Save,
  Image as ImageIcon,
  MessageSquare,
  FileText,
  Play,
  CheckCircle2,
  Sparkles,
  ExternalLink,
  Info,
  Key,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { MainBotConfig, MenuButton, MediaAttachment, CuratedProduct } from '../types';

interface SellingBotManagerProps {
  mainBot: MainBotConfig;
  mediaLibrary: MediaAttachment[];
  curatedProducts: CuratedProduct[];
  onSaveMainBot: (updated: MainBotConfig) => void;
  onSendBroadcast: (message: string, mediaUrl?: string) => void;
  onSimulateOrder: (productCode: string, user: string) => Promise<any>;
}

export const SellingBotManager: React.FC<SellingBotManagerProps> = ({
  mainBot,
  mediaLibrary,
  curatedProducts,
  onSaveMainBot,
  onSendBroadcast,
  onSimulateOrder,
}) => {
  const [botForm, setBotForm] = useState<MainBotConfig>(mainBot);
  const [activeSubTab, setActiveSubTab] = useState<'credentials' | 'texts' | 'keyboards' | 'media' | 'broadcast' | 'simulator'>('credentials');
  const [saveSuccessNotice, setSaveSuccessNotice] = useState<string | null>(null);

  // Keep botForm synced if parent state updates
  useEffect(() => {
    setBotForm(mainBot);
  }, [mainBot]);

  // New button state
  const [newBtnLabel, setNewBtnLabel] = useState('');
  const [newBtnType, setNewBtnType] = useState<'callback' | 'url'>('callback');
  const [newBtnTarget, setNewBtnTarget] = useState('catalog');

  // Broadcast state
  const [broadcastText, setBroadcastText] = useState('⚡️ SPECIAL DISPATCH: ChatGPT & Claude Keys restocked! Tap below to request /Get/Product.');
  const [selectedMediaUrl, setSelectedMediaUrl] = useState(mainBot.welcomeGifUrl);
  const [broadcastSentStatus, setBroadcastSentStatus] = useState<string | null>(null);

  // Simulator chat state
  const [simMessages, setSimMessages] = useState<
    { sender: 'user' | 'bot'; text: string; media?: string; buttons?: MenuButton[] }[]
  >([
    {
      sender: 'bot',
      text: mainBot.welcomeText,
      media: mainBot.welcomeGifUrl,
      buttons: mainBot.menuButtons,
    },
  ]);
  const [simInput, setSimInput] = useState('');
  const [simCodeInput, setSimCodeInput] = useState('KEX001');

  const handleSaveForm = () => {
    onSaveMainBot(botForm);
    setSaveSuccessNotice('Selling Bot configuration saved successfully!');
    setTimeout(() => setSaveSuccessNotice(null), 3500);
  };

  const handleAddButton = () => {
    if (!newBtnLabel.trim()) return;
    const newBtn: MenuButton = {
      id: `btn_${Date.now()}`,
      label: newBtnLabel.trim(),
      type: newBtnType,
      target: newBtnTarget.trim(),
      row: botForm.menuButtons.length % 2,
    };
    const updated = { ...botForm, menuButtons: [...botForm.menuButtons, newBtn] };
    setBotForm(updated);
    setNewBtnLabel('');
  };

  const handleRemoveButton = (id: string) => {
    const updated = {
      ...botForm,
      menuButtons: botForm.menuButtons.filter((b) => b.id !== id),
    };
    setBotForm(updated);
  };

  const handleSendBroadcastAction = () => {
    if (!broadcastText.trim()) return;
    onSendBroadcast(broadcastText, selectedMediaUrl);
    setBroadcastSentStatus(`Broadcast sent successfully to ${botForm.totalSubscribers} subscribers!`);
    setTimeout(() => setBroadcastSentStatus(null), 4000);
  };

  // Chat simulator action handler
  const handleSimUserSend = async (userText: string) => {
    const textLower = userText.toLowerCase().trim();
    const newLogs = [...simMessages, { sender: 'user' as const, text: userText }];

    if (textLower === '/start') {
      newLogs.push({
        sender: 'bot',
        text: botForm.welcomeText,
        media: botForm.welcomeGifUrl,
        buttons: botForm.menuButtons,
      });
    } else if (textLower.includes('/get/product') || textLower.startsWith('/get')) {
      // Extract product code or use fallback
      const parts = userText.split(' ');
      const code = parts[1] || simCodeInput || 'KEX001';
      newLogs.push({
        sender: 'bot',
        text: `🔍 Processing request "/Get/Product ${code}"... Connecting to manual delivery queue...`,
      });
      setSimMessages(newLogs);

      const res = await onSimulateOrder(code, '@simulated_buyer');
      if (res && res.invoiceMessage) {
        setSimMessages((prev) => [
          ...prev,
          { sender: 'bot', text: res.invoiceMessage, media: mediaLibrary[2]?.url },
          { sender: 'bot', text: res.waitingMessage },
        ]);
      }
      return;
    } else if (textLower.includes('help')) {
      newLogs.push({ sender: 'bot', text: botForm.helpText });
    } else if (textLower.includes('purchase') || textLower.includes('how')) {
      newLogs.push({ sender: 'bot', text: botForm.purchaseInstructions });
    } else {
      newLogs.push({
        sender: 'bot',
        text: `🤖 Main Selling Bot received: "${userText}".\nType "/Get/Product KEX001" to order or "/start" to reload menu.`,
        buttons: botForm.menuButtons,
      });
    }
    setSimMessages(newLogs);
    setSimInput('');
  };

  return (
    <div className="space-y-6">
      {/* Save Success Notice Banner */}
      {saveSuccessNotice && (
        <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-4 font-mono text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
          <div className="flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-700" />
            <span>{saveSuccessNotice}</span>
          </div>
          <span className="text-[10px] bg-emerald-800 text-white px-2 py-0.5 uppercase">LIVE_SYNCED</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-[#141414] border-2 border-[#141414] text-[#E4E3E0] p-4 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold font-mono uppercase text-white tracking-wide">
              Main Selling Bot Dashboard
            </h2>
            <span
              className={`text-[10px] font-mono px-2 py-0.5 font-bold uppercase border ${
                botForm.status === 'ONLINE'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : botForm.status === 'MAINTENANCE'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}
            >
              {botForm.status}
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3]">
            Username: <strong className="text-white">{botForm.botUsername}</strong> | Token:{' '}
            <span className="font-mono text-cyan-400">
              {botForm.botToken ? `${botForm.botToken.slice(0, 10)}...` : 'Not Set'}
            </span>{' '}
            | Active Subscribers: <strong className="text-amber-400">{botForm.totalSubscribers}</strong>
          </p>
        </div>

        <button
          onClick={handleSaveForm}
          className="flex items-center space-x-2 bg-amber-400 hover:bg-amber-300 text-[#141414] font-mono font-bold text-xs uppercase px-4 py-2.5 border border-[#141414] cursor-pointer shadow-sm self-start md:self-auto transition-colors"
        >
          <Save className="w-4 h-4" />
          <span>Save Bot Config</span>
        </button>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap border-b-2 border-[#141414] bg-[#F4F3F0]">
        <button
          onClick={() => setActiveSubTab('credentials')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'credentials'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <Key className="w-4 h-4 text-amber-400" />
          <span>Bot Credentials &amp; API Token</span>
        </button>

        <button
          onClick={() => setActiveSubTab('texts')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'texts'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Editable Bot Texts</span>
        </button>

        <button
          onClick={() => setActiveSubTab('keyboards')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'keyboards'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>Inline Keyboard Builder ({botForm.menuButtons.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('media')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'media'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>GIFs &amp; Visualization Manager</span>
        </button>

        <button
          onClick={() => setActiveSubTab('broadcast')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'broadcast'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <Send className="w-4 h-4 text-cyan-400" />
          <span>Subscriber Broadcast Engine</span>
        </button>

        <button
          onClick={() => setActiveSubTab('simulator')}
          className={`flex items-center space-x-2 px-4 py-3 font-mono text-xs font-bold uppercase cursor-pointer border-r border-[#141414] ${
            activeSubTab === 'simulator'
              ? 'bg-[#141414] text-white'
              : 'bg-transparent text-[#141414] hover:bg-[#E4E3E0]'
          }`}
        >
          <Play className="w-4 h-4 text-amber-400" />
          <span>Interactive Bot Simulator</span>
        </button>
      </div>

      {/* SUB TAB 0: BOT CREDENTIALS & API TOKEN EDITING */}
      {activeSubTab === 'credentials' && (
        <div className="bg-white border-2 border-[#141414] p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-[#141414] pb-3">
            <div>
              <h3 className="text-sm font-bold font-mono uppercase text-[#141414] flex items-center space-x-2">
                <Key className="w-4 h-4 text-amber-500" />
                <span>Selling Bot Credentials &amp; Telegram API Token</span>
              </h3>
              <p className="text-xs font-mono text-[#666666]">
                Configure your official Telegram Bot API Token obtained from @BotFather.
              </p>
            </div>
            <button
              onClick={handleSaveForm}
              className="bg-amber-400 hover:bg-amber-300 text-[#141414] font-mono font-bold text-xs uppercase px-4 py-2 border border-[#141414] cursor-pointer"
            >
              Save Credentials
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 font-mono text-xs">
            {/* Bot Username */}
            <div className="space-y-2">
              <label className="block font-bold uppercase text-[#141414]">
                Telegram Bot Username (Handle)
              </label>
              <input
                type="text"
                value={botForm.botUsername}
                onChange={(e) => setBotForm({ ...botForm, botUsername: e.target.value })}
                placeholder="e.g. @MyStoreSellingBot"
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-[#666666]">
                Must start with <code className="bg-[#E4E3E0] px-1 font-bold">@</code> and match the handle registered with @BotFather.
              </p>
            </div>

            {/* Telegram Bot API Token */}
            <div className="space-y-2">
              <label className="block font-bold uppercase text-[#141414]">
                Telegram Bot API Token
              </label>
              <input
                type="text"
                value={botForm.botToken}
                onChange={(e) => setBotForm({ ...botForm, botToken: e.target.value })}
                placeholder="e.g. 123456789:ABCdefGHIjklMNOpqrsTUVwxyZ"
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-[#666666]">
                Secret HTTP API token generated by Telegram's @BotFather bot.
              </p>
            </div>

            {/* Operating Status */}
            <div className="space-y-2">
              <label className="block font-bold uppercase text-[#141414]">
                Bot Operating Status
              </label>
              <select
                value={botForm.status}
                onChange={(e) => setBotForm({ ...botForm, status: e.target.value as any })}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono focus:outline-none focus:border-amber-500"
              >
                <option value="ONLINE">ONLINE - Active and processing customer /Get/Product requests</option>
                <option value="MAINTENANCE">MAINTENANCE - Show temporary maintenance message</option>
                <option value="PAUSED">PAUSED - Bot offline</option>
              </select>
            </div>

            {/* Active Subscribers */}
            <div className="space-y-2">
              <label className="block font-bold uppercase text-[#141414]">
                Registered Subscribers Count
              </label>
              <input
                type="number"
                value={botForm.totalSubscribers}
                onChange={(e) => setBotForm({ ...botForm, totalSubscribers: parseInt(e.target.value, 10) || 0 })}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <div className="bg-[#F4F3F0] border border-[#141414] p-4 font-mono text-xs space-y-2">
            <div className="font-bold text-[#141414] flex items-center space-x-2">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>How to get your Telegram Bot API Token:</span>
            </div>
            <ol className="list-decimal list-inside space-y-1 text-[#666666] text-[11px]">
              <li>Open Telegram and search for <strong className="text-[#141414]">@BotFather</strong>.</li>
              <li>Send command <code className="bg-[#E4E3E0] px-1 font-bold">/newbot</code> or select an existing bot.</li>
              <li>Copy the HTTP API Token string and paste it into the input above.</li>
              <li>Click <strong>Save Bot Config</strong> to apply changes live across the platform.</li>
            </ol>
          </div>
        </div>
      )}

      {/* SUB TAB 1: EDITABLE BOT TEXTS */}
      {activeSubTab === 'texts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Welcome Text */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-2">
            <label className="block font-mono text-xs font-bold uppercase text-[#141414]">
              1. Bot Welcome Message (/start)
            </label>
            <textarea
              value={botForm.welcomeText}
              onChange={(e) => setBotForm({ ...botForm, welcomeText: e.target.value })}
              rows={4}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
            <p className="text-[11px] font-mono text-[#666666]">
              Displayed when a customer starts the bot. Supports Markdown (*bold*, _italic_).
            </p>
          </div>

          {/* Purchase Instructions */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-2">
            <label className="block font-mono text-xs font-bold uppercase text-[#141414]">
              2. Purchase Instructions Text
            </label>
            <textarea
              value={botForm.purchaseInstructions}
              onChange={(e) => setBotForm({ ...botForm, purchaseInstructions: e.target.value })}
              rows={4}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
            <p className="text-[11px] font-mono text-[#666666]">
              Explains how customers trigger `/Get/Product` and receive invoice & manual delivery.
            </p>
          </div>

          {/* Invoice Template */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-2">
            <label className="block font-mono text-xs font-bold uppercase text-[#141414]">
              3. Automated Invoice Template
            </label>
            <textarea
              value={botForm.invoiceTemplate}
              onChange={(e) => setBotForm({ ...botForm, invoiceTemplate: e.target.value })}
              rows={4}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
            <p className="text-[11px] font-mono text-[#666666]">
              Variables: <code className="bg-[#E4E3E0] px-1 font-bold">{"{{ORDER_ID}}"}</code>,{' '}
              <code className="bg-[#E4E3E0] px-1 font-bold">{"{{PRODUCT_NAME}}"}</code>,{' '}
              <code className="bg-[#E4E3E0] px-1 font-bold">{"{{PRODUCT_CODE}}"}</code>,{' '}
              <code className="bg-[#E4E3E0] px-1 font-bold">{"{{PRICE_USD}}"}</code>,{' '}
              <code className="bg-[#E4E3E0] px-1 font-bold">{"{{TELEGRAM_USER}}"}</code>
            </p>
          </div>

          {/* Waiting Delivery Text */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-2">
            <label className="block font-mono text-xs font-bold uppercase text-[#141414]">
              4. Waiting Delivery Queue Notice
            </label>
            <textarea
              value={botForm.waitingDeliveryText}
              onChange={(e) => setBotForm({ ...botForm, waitingDeliveryText: e.target.value })}
              rows={4}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
            <p className="text-[11px] font-mono text-[#666666]">
              Sent right after invoice to notify customer their order is queued for manual dispatch.
            </p>
          </div>

          {/* Help Text */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-2 md:col-span-2">
            <label className="block font-mono text-xs font-bold uppercase text-[#141414]">
              5. Help & Support Message
            </label>
            <textarea
              value={botForm.helpText}
              onChange={(e) => setBotForm({ ...botForm, helpText: e.target.value })}
              rows={3}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono text-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]"
            />
          </div>
        </div>
      )}

      {/* SUB TAB 2: INLINE KEYBOARD BUILDER */}
      {activeSubTab === 'keyboards' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2">
              Add New Telegram Menu Button
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Button Label Text
                </label>
                <input
                  type="text"
                  placeholder="e.g. 🛒 Browse Catalog"
                  value={newBtnLabel}
                  onChange={(e) => setNewBtnLabel(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Action Type
                </label>
                <select
                  value={newBtnType}
                  onChange={(e) => setNewBtnType(e.target.value as any)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                >
                  <option value="callback">Bot Callback Data</option>
                  <option value="url">External Deep-link URL</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Target / Payload
                </label>
                <input
                  type="text"
                  placeholder="e.g. catalog OR https://t.me/admin"
                  value={newBtnTarget}
                  onChange={(e) => setNewBtnTarget(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>
            </div>

            <button
              onClick={handleAddButton}
              className="flex items-center space-x-2 bg-[#141414] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase px-4 py-2 border border-[#141414] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Keyboard Button</span>
            </button>
          </div>

          {/* Active Buttons Matrix */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2">
              Active Telegram Keyboard Layout
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {botForm.menuButtons.map((btn) => (
                <div
                  key={btn.id}
                  className="bg-[#F4F3F0] border border-[#141414] p-3 flex items-center justify-between font-mono"
                >
                  <div className="space-y-0.5">
                    <div className="font-bold text-xs text-[#141414] flex items-center space-x-2">
                      <span>{btn.label}</span>
                      <span className="bg-[#141414] text-white text-[9px] px-1.5 py-0.2 uppercase">
                        {btn.type}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#666666]">
                      Target: <code className="text-[#141414] font-bold">{btn.target}</code>
                    </div>
                  </div>

                  <button
                    onClick={() => handleRemoveButton(btn.id)}
                    className="text-rose-600 hover:text-rose-800 p-1 cursor-pointer"
                    title="Remove button"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 3: GIFS & MEDIA VISUALIZATION */}
      {activeSubTab === 'media' && (
        <div className="space-y-6">
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2">
              Main Welcome GIF / Media Header
            </h3>

            <div className="space-y-2">
              <label className="block text-xs font-mono font-bold uppercase text-[#141414]">
                Active Welcome GIF URL
              </label>
              <input
                type="text"
                value={botForm.welcomeGifUrl}
                onChange={(e) => setBotForm({ ...botForm, welcomeGifUrl: e.target.value })}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
              />
            </div>

            {botForm.welcomeGifUrl && (
              <div className="border border-[#141414] bg-[#141414] p-2 max-w-sm">
                <img
                  src={botForm.welcomeGifUrl}
                  alt="Welcome GIF"
                  className="w-full h-40 object-cover border border-[#262626]"
                />
                <span className="block text-[10px] font-mono text-[#A3A3A3] mt-1 text-center">
                  Live Telegram Preview Image
                </span>
              </div>
            )}
          </div>

          {/* Media Attachments Library */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2">
              Media Attachments Library
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {mediaLibrary.map((item) => (
                <div key={item.id} className="bg-[#F4F3F0] border border-[#141414] p-3 space-y-2 font-mono">
                  <img src={item.url} alt={item.title} className="w-full h-32 object-cover border border-[#141414]" />
                  <div className="text-xs font-bold text-[#141414]">{item.title}</div>
                  <div className="text-[10px] text-[#666666] uppercase">Category: {item.category}</div>
                  <button
                    onClick={() => setBotForm({ ...botForm, welcomeGifUrl: item.url })}
                    className="w-full bg-[#141414] text-white hover:bg-[#262626] text-[10px] font-bold uppercase py-1 cursor-pointer"
                  >
                    Set as Welcome GIF
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 4: SUBSCRIBER BROADCAST ENGINE */}
      {activeSubTab === 'broadcast' && (
        <div className="bg-white border-2 border-[#141414] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#141414] pb-3">
            <div>
              <h3 className="text-sm font-bold font-mono uppercase text-[#141414]">
                Broadcast Message to Selling Bot Subscribers
              </h3>
              <p className="text-xs font-mono text-[#666666]">
                Target Audience: <strong className="text-[#141414]">{botForm.totalSubscribers} active Telegram bot users</strong>
              </p>
            </div>
            <span className="bg-cyan-100 text-cyan-900 border border-cyan-400 font-mono text-xs font-bold px-2 py-1 uppercase">
              LIVE BROADCASTER
            </span>
          </div>

          {broadcastSentStatus && (
            <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-3 font-mono text-xs font-bold flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              <span>{broadcastSentStatus}</span>
            </div>
          )}

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold uppercase text-[#141414]">
              Broadcast Message Body (Markdown / Emojis / Links)
            </label>
            <textarea
              value={broadcastText}
              onChange={(e) => setBroadcastText(e.target.value)}
              rows={4}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-3 text-xs font-mono"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-mono font-bold uppercase text-[#141414]">
              Attached GIF / Media Banner URL (Optional)
            </label>
            <input
              type="text"
              value={selectedMediaUrl}
              onChange={(e) => setSelectedMediaUrl(e.target.value)}
              className="w-full bg-[#F4F3F0] border border-[#141414] p-2.5 text-xs font-mono"
            />
          </div>

          <button
            onClick={handleSendBroadcastAction}
            className="flex items-center space-x-2 bg-cyan-400 hover:bg-cyan-300 text-[#141414] font-mono font-bold text-xs uppercase px-5 py-3 border-2 border-[#141414] cursor-pointer shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>Dispatch Broadcast to {botForm.totalSubscribers} Users</span>
          </button>
        </div>
      )}

      {/* SUB TAB 5: INTERACTIVE BOT SIMULATOR */}
      {activeSubTab === 'simulator' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Controls Panel */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2">
              Simulator Controls
            </h3>

            <div className="space-y-2 font-mono text-xs">
              <label className="block font-bold text-[#141414]">Test Product Code for /Get/Product</label>
              <select
                value={simCodeInput}
                onChange={(e) => setSimCodeInput(e.target.value)}
                className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs"
              >
                {curatedProducts.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.id} - {p.name} (${p.retailPriceUsd})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <span className="block font-mono text-[11px] font-bold uppercase text-[#141414]">
                Quick Trigger Buttons
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleSimUserSend('/start')}
                  className="bg-[#141414] text-white hover:bg-[#262626] font-mono text-xs font-bold py-2 border border-[#141414] cursor-pointer"
                >
                  /start
                </button>
                <button
                  onClick={() => handleSimUserSend(`/Get/Product ${simCodeInput}`)}
                  className="bg-amber-400 text-[#141414] hover:bg-amber-300 font-mono text-xs font-bold py-2 border border-[#141414] cursor-pointer"
                >
                  /Get/Product {simCodeInput}
                </button>
              </div>
            </div>

            <div className="bg-[#F4F3F0] border border-[#141414] p-3 space-y-1 font-mono text-[11px] text-[#141414]">
              <div className="font-bold flex items-center space-x-1">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                <span>Workflow Test Guide:</span>
              </div>
              <p>
                1. Click <strong>/Get/Product {simCodeInput}</strong> to trigger an automated invoice & notification from the bot.
              </p>
              <p>
                2. Order will be queued under <strong>Supplier APIs -&gt; Manual Delivery Queue</strong> for admin fulfillment.
              </p>
            </div>
          </div>

          {/* Telegram Phone Simulator Frame */}
          <div className="lg:col-span-2 bg-[#0F172A] border-4 border-[#141414] shadow-xl p-4 font-sans text-white flex flex-col justify-between h-[520px]">
            {/* Telegram Header */}
            <div className="bg-[#1E293B] p-3 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-amber-400 text-[#141414] font-bold flex items-center justify-center font-mono text-xs">
                  AEX
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-100 font-mono">{botForm.botUsername}</h4>
                  <span className="text-[10px] text-emerald-400 font-mono">bot • 24/7 Dispatch Online</span>
                </div>
              </div>
              <span className="text-[10px] font-mono bg-slate-800 text-slate-300 px-2 py-0.5 border border-slate-700">
                TG_PREVIEW
              </span>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs">
              {simMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3 border ${
                      m.sender === 'user'
                        ? 'bg-amber-400 text-[#141414] border-amber-500 font-medium'
                        : 'bg-[#1E293B] text-slate-100 border-slate-700'
                    }`}
                  >
                    {m.media && (
                      <img
                        src={m.media}
                        alt="Bot Media"
                        className="w-full max-h-40 object-cover border border-slate-600 mb-2"
                      />
                    )}
                    <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>

                    {/* Inline Keyboard Buttons */}
                    {m.buttons && m.buttons.length > 0 && (
                      <div className="mt-3 pt-2 border-t border-slate-700 grid grid-cols-2 gap-1.5">
                        {m.buttons.map((b) => (
                          <button
                            key={b.id}
                            onClick={() => handleSimUserSend(b.target === 'catalog' ? '/start' : b.target)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-600 text-[10px] font-bold py-1.5 px-2 text-center cursor-pointer truncate"
                          >
                            {b.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input Bar */}
            <div className="pt-2 border-t border-slate-700 flex space-x-2">
              <input
                type="text"
                placeholder="Type command e.g. /Get/Product KEX001..."
                value={simInput}
                onChange={(e) => setSimInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && simInput && handleSimUserSend(simInput)}
                className="flex-1 bg-[#1E293B] border border-slate-700 text-slate-100 p-2 text-xs font-mono focus:outline-none"
              />
              <button
                onClick={() => simInput && handleSimUserSend(simInput)}
                className="bg-amber-400 hover:bg-amber-300 text-[#141414] font-bold font-mono px-3 text-xs uppercase"
              >
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
