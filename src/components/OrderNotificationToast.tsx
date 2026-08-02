import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  CheckCircle2,
  Clock,
  Zap,
  Volume2,
  VolumeX,
  RotateCcw,
  ExternalLink,
  ChevronRight,
  PackageCheck,
  Send,
  Sparkles,
  AlertTriangle,
  CreditCard,
  Trash2,
  Search,
  Filter,
} from 'lucide-react';

export interface OrderToastNotification {
  id: string;
  orderId: string;
  type: 'NEW_ORDER' | 'DISPATCHED' | 'PAYMENT_CONFIRMED' | 'STATUS_CHANGED';
  customerUser: string;
  productCode: string;
  productName: string;
  amountUsd: number;
  oldStatus?: string;
  newStatus: string;
  timestamp: string;
  keyPayload?: string;
  notes?: string;
  read?: boolean;
}

interface OrderNotificationToastProps {
  notifications: OrderToastNotification[];
  onDismissToast: (id: string) => void;
  onClearAll: () => void;
  onSelectOrder: (orderId: string) => void;
  onTriggerTestOrderEvent: () => void;
  onQuickDispatch?: (orderId: string, payload: string) => void;
}

export const OrderNotificationToast: React.FC<OrderNotificationToastProps> = ({
  notifications,
  onDismissToast,
  onClearAll,
  onSelectOrder,
  onTriggerTestOrderEvent,
  onQuickDispatch,
}) => {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [quickDispatchingId, setQuickDispatchingId] = useState<string | null>(null);
  const [quickPayloadInput, setQuickPayloadInput] = useState<string>('CHATGPT-PRO-KEY-882910-AUTODISPATCH');
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Audio chime synthesis using Web Audio API
  useEffect(() => {
    if (notifications.length > 0 && soundEnabled) {
      const latest = notifications[0];
      // Only chime if added within last 2 seconds
      const now = Date.now();
      const notifTime = new Date(latest.timestamp).getTime();
      if (Math.abs(now - notifTime) < 3000) {
        try {
          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
          if (AudioContext) {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            
            // Frequencies based on notification type
            if (latest.type === 'NEW_ORDER') {
              osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
              osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.15); // A5
            } else if (latest.type === 'DISPATCHED') {
              osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
              osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.15); // E5
            } else {
              osc.frequency.setValueAtTime(440, ctx.currentTime); // A4
              osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.2); // A5
            }

            gain.gain.setValueAtTime(0.08, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);

            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.25);
          }
        } catch (e) {
          // Audio context play blocked or unsupported
        }
      }
    }
  }, [notifications, soundEnabled]);

  // Unread count
  const unreadCount = notifications.filter((n) => !n.read).length;

  // Active floating toasts (max 4 visible at once)
  const activeToasts = notifications.slice(0, 4);

  // Filtered notifications for history drawer
  const filteredHistory = notifications.filter((n) => {
    if (filterType !== 'ALL' && n.type !== filterType) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchOrder = n.orderId.toLowerCase().includes(q);
      const matchCust = n.customerUser.toLowerCase().includes(q);
      const matchProd = n.productName.toLowerCase().includes(q) || n.productCode.toLowerCase().includes(q);
      if (!matchOrder && !matchCust && !matchProd) return false;
    }
    return true;
  });

  const handleQuickDispatchSubmit = (orderId: string) => {
    if (onQuickDispatch) {
      onQuickDispatch(orderId, quickPayloadInput);
      setQuickDispatchingId(null);
    }
  };

  return (
    <>
      {/* Floating Top/Bottom Right Control & Active Toasts Container */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end space-y-3 max-w-md w-full px-3 pointer-events-none font-mono">
        {/* Floating Notification Bell Badge & Test Trigger Button */}
        <div className="pointer-events-auto flex items-center space-x-2 bg-[#141414] border-2 border-white text-white px-3 py-2 shadow-2xl rounded-sm">
          <button
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center space-x-2 text-xs font-bold uppercase hover:text-amber-400 transition-colors cursor-pointer"
            title="Open Order Status Notification Log History"
          >
            <div className="relative">
              <Bell className="w-4 h-4 text-amber-400" />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center animate-bounce border border-white">
                  {unreadCount}
                </span>
              )}
            </div>
            <span>Order Logs ({notifications.length})</span>
          </button>

          <span className="text-gray-600">|</span>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer"
            title={soundEnabled ? 'Mute Chime Sound' : 'Enable Chime Sound'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5 text-gray-500" />}
          </button>

          <span className="text-gray-600">|</span>

          <button
            onClick={onTriggerTestOrderEvent}
            className="bg-amber-400 hover:bg-amber-300 text-[#141414] text-[10px] font-extrabold uppercase px-2 py-1 flex items-center space-x-1 cursor-pointer transition-all active:scale-95"
            title="Trigger a simulated manual delivery order backend status change"
          >
            <Zap className="w-3 h-3 text-[#141414]" />
            <span>Simulate Change</span>
          </button>
        </div>

        {/* Active Toast Stack Cards */}
        {activeToasts.map((toast) => {
          const isHovered = hoveredId === toast.id;

          return (
            <div
              key={toast.id}
              onMouseEnter={() => setHoveredId(toast.id)}
              onMouseLeave={() => setHoveredId(null)}
              className={`pointer-events-auto w-full transition-all duration-300 transform translate-y-0 opacity-100 shadow-2xl border-2 ${
                toast.type === 'NEW_ORDER'
                  ? 'bg-[#141414] text-white border-amber-400'
                  : toast.type === 'DISPATCHED'
                  ? 'bg-[#141414] text-white border-emerald-400'
                  : toast.type === 'PAYMENT_CONFIRMED'
                  ? 'bg-[#141414] text-white border-cyan-400'
                  : 'bg-[#141414] text-white border-purple-400'
              } p-4 rounded-sm relative group overflow-hidden`}
            >
              {/* Top Status Header */}
              <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-2">
                <div className="flex items-center space-x-2">
                  {toast.type === 'NEW_ORDER' && (
                    <span className="bg-amber-400 text-[#141414] text-[10px] font-black px-2 py-0.5 uppercase flex items-center gap-1">
                      <Clock className="w-3 h-3 animate-spin text-[#141414]" />
                      <span>NEW MANUAL ORDER RECEIVED</span>
                    </span>
                  )}
                  {toast.type === 'DISPATCHED' && (
                    <span className="bg-emerald-400 text-[#141414] text-[10px] font-black px-2 py-0.5 uppercase flex items-center gap-1">
                      <PackageCheck className="w-3 h-3 text-[#141414]" />
                      <span>ORDER DISPATCHED</span>
                    </span>
                  )}
                  {toast.type === 'PAYMENT_CONFIRMED' && (
                    <span className="bg-cyan-400 text-[#141414] text-[10px] font-black px-2 py-0.5 uppercase flex items-center gap-1">
                      <CreditCard className="w-3 h-3 text-[#141414]" />
                      <span>PAYMENT AUTO-CONFIRMED</span>
                    </span>
                  )}
                  {toast.type === 'STATUS_CHANGED' && (
                    <span className="bg-purple-400 text-[#141414] text-[10px] font-black px-2 py-0.5 uppercase flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-[#141414]" />
                      <span>STATUS UPDATED</span>
                    </span>
                  )}

                  <span className="text-[10px] text-gray-400 font-mono">{toast.timestamp}</span>
                </div>

                <button
                  onClick={() => onDismissToast(toast.id)}
                  className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                  title="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Toast Payload Content */}
              <div className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <strong className="text-amber-300 font-bold text-sm">{toast.orderId}</strong>
                  <span className="bg-gray-800 text-gray-200 text-[10px] px-1.5 py-0.5 border border-gray-700 font-bold">
                    ${toast.amountUsd.toFixed(2)} USD
                  </span>
                </div>

                <div className="text-gray-300 flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-purple-300 font-bold">{toast.customerUser}</span>
                  <span>•</span>
                  <span className="text-gray-200 font-bold truncate max-w-[200px]" title={toast.productName}>
                    {toast.productName} ({toast.productCode})
                  </span>
                </div>

                {toast.notes && (
                  <p className="text-[11px] text-gray-400 italic bg-gray-900/80 p-1.5 border border-gray-800 rounded-sm">
                    {toast.notes}
                  </p>
                )}

                {toast.keyPayload && (
                  <div className="bg-emerald-950/60 border border-emerald-500/40 p-1.5 text-[11px] text-emerald-300 font-mono font-bold">
                    🔑 Payload Delivered: {toast.keyPayload}
                  </div>
                )}
              </div>

              {/* Action Buttons inside Toast */}
              <div className="mt-3 pt-2 border-t border-gray-800 flex items-center justify-between text-[11px]">
                <button
                  onClick={() => onSelectOrder(toast.orderId)}
                  className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center space-x-1 cursor-pointer"
                >
                  <span>View Queue</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {toast.newStatus === 'WAITING_DISPATCH' && onQuickDispatch && (
                  <div>
                    {quickDispatchingId === toast.id ? (
                      <div className="flex items-center space-x-1">
                        <input
                          type="text"
                          value={quickPayloadInput}
                          onChange={(e) => setQuickPayloadInput(e.target.value)}
                          className="bg-black border border-amber-400 text-white text-[10px] px-1.5 py-0.5 w-32 focus:outline-none"
                        />
                        <button
                          onClick={() => handleQuickDispatchSubmit(toast.orderId)}
                          className="bg-emerald-500 text-black text-[10px] font-bold px-2 py-0.5 cursor-pointer"
                        >
                          Send
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setQuickDispatchingId(toast.id)}
                        className="bg-amber-400 hover:bg-amber-300 text-black font-extrabold text-[10px] px-2 py-0.5 uppercase flex items-center space-x-1 cursor-pointer"
                      >
                        <Send className="w-3 h-3" />
                        <span>Quick Dispatch Key</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Animated Progress Auto-Dismiss Bar */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-800 overflow-hidden">
                <div
                  className={`h-full ${
                    toast.type === 'NEW_ORDER'
                      ? 'bg-amber-400'
                      : toast.type === 'DISPATCHED'
                      ? 'bg-emerald-400'
                      : 'bg-cyan-400'
                  } transition-all duration-100 ${isHovered ? 'w-full opacity-30' : 'animate-toastProgress'}`}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Notification History Log Drawer (Side Panel Overlay) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex justify-end font-mono">
          <div className="w-full max-w-lg bg-[#E4E3E0] text-[#141414] h-full shadow-2xl flex flex-col justify-between border-l-4 border-[#141414] animate-fadeIn">
            {/* Drawer Header */}
            <div className="bg-[#141414] text-white p-5 border-b-2 border-[#141414] flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <Bell className="w-5 h-5 text-amber-400" />
                  <h3 className="font-black text-sm uppercase tracking-wide">
                    Manual Order Status Change Audit Log
                  </h3>
                </div>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Real-time backend trigger history for manual delivery orders.
                </p>
              </div>

              <button
                onClick={() => setIsDrawerOpen(false)}
                className="text-gray-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white border-b-2 border-[#141414] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-gray-500 absolute left-2.5 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search order ID, buyer, product..."
                    className="w-full bg-[#E4E3E0] border border-[#141414] pl-8 pr-2.5 py-1.5 text-xs font-mono focus:outline-none"
                  />
                </div>

                <button
                  onClick={onClearAll}
                  className="bg-red-100 hover:bg-red-200 text-red-900 border border-red-400 text-[10px] font-bold uppercase px-2.5 py-1.5 flex items-center space-x-1 cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3 h-3 text-red-700" />
                  <span>Clear All</span>
                </button>
              </div>

              <div className="flex items-center space-x-1 text-[10px] font-bold uppercase overflow-x-auto pb-1">
                <span className="text-gray-600 mr-1 flex items-center gap-0.5">
                  <Filter className="w-3 h-3" /> Type:
                </span>
                {['ALL', 'NEW_ORDER', 'DISPATCHED', 'PAYMENT_CONFIRMED', 'STATUS_CHANGED'].map((t) => (
                  <button
                    key={t}
                    onClick={() => setFilterType(t)}
                    className={`px-2 py-0.5 border cursor-pointer whitespace-nowrap ${
                      filterType === t
                        ? 'bg-[#141414] text-white border-[#141414]'
                        : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
                    }`}
                  >
                    {t.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Log Items History List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {filteredHistory.length === 0 ? (
                <div className="text-center py-12 text-gray-500 italic text-xs">
                  No order status notifications recorded yet. Click "Simulate Change" to test!
                </div>
              ) : (
                filteredHistory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border-2 border-[#141414] p-3 space-y-2 shadow-xs hover:border-purple-600 transition-colors"
                  >
                    <div className="flex items-center justify-between border-b border-[#E4E3E0] pb-1.5 text-xs">
                      <div className="flex items-center space-x-2">
                        {item.type === 'NEW_ORDER' && (
                          <span className="bg-amber-100 text-amber-950 border border-amber-400 font-bold text-[10px] px-1.5 py-0.2">
                            NEW ORDER
                          </span>
                        )}
                        {item.type === 'DISPATCHED' && (
                          <span className="bg-emerald-100 text-emerald-950 border border-emerald-400 font-bold text-[10px] px-1.5 py-0.2">
                            DELIVERED
                          </span>
                        )}
                        {item.type === 'PAYMENT_CONFIRMED' && (
                          <span className="bg-cyan-100 text-cyan-950 border border-cyan-400 font-bold text-[10px] px-1.5 py-0.2">
                            PAYMENT CONFIRMED
                          </span>
                        )}
                        {item.type === 'STATUS_CHANGED' && (
                          <span className="bg-purple-100 text-purple-950 border border-purple-400 font-bold text-[10px] px-1.5 py-0.2">
                            STATUS CHANGED
                          </span>
                        )}
                        <strong className="text-[#141414] font-black">{item.orderId}</strong>
                      </div>

                      <span className="text-[10px] text-gray-500">{item.timestamp}</span>
                    </div>

                    <div className="text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-800">{item.customerUser}</span>
                        <span className="font-extrabold text-[#141414]">${item.amountUsd.toFixed(2)} USD</span>
                      </div>
                      <div className="text-gray-700 font-bold">
                        Product: {item.productName} ({item.productCode})
                      </div>
                      {item.notes && <p className="text-[11px] text-gray-600 bg-gray-50 p-1.5 border border-gray-200">{item.notes}</p>}
                      {item.keyPayload && (
                        <div className="text-[10px] bg-emerald-50 text-emerald-900 border border-emerald-300 p-1 font-mono">
                          Key Sent: {item.keyPayload}
                        </div>
                      )}
                    </div>

                    <div className="pt-1 flex items-center justify-between text-[10px]">
                      <span className="text-gray-500">
                        Status: <strong className="text-black uppercase">{item.newStatus}</strong>
                      </span>
                      <button
                        onClick={() => {
                          onSelectOrder(item.orderId);
                          setIsDrawerOpen(false);
                        }}
                        className="text-purple-700 hover:underline font-bold flex items-center space-x-0.5 cursor-pointer"
                      >
                        <span>Open Supplier Queue</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Drawer Footer */}
            <div className="bg-[#141414] text-white p-3 border-t-2 border-[#141414] flex items-center justify-between text-xs">
              <span className="text-gray-400">Auto-polling active every 4 seconds</span>
              <button
                onClick={onTriggerTestOrderEvent}
                className="bg-amber-400 hover:bg-amber-300 text-[#141414] font-black text-[11px] uppercase px-3 py-1 cursor-pointer"
              >
                Test Order Trigger
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
