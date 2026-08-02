import React, { useState, useMemo } from 'react';
import { Search, X, Smile, Sparkles, Check, Copy } from 'lucide-react';

export interface EmojiItem {
  emoji: string;
  name: string;
  category: 'popular' | 'shop' | 'status' | 'tech' | 'social' | 'celebration';
  keywords: string[];
}

export const TELEGRAM_EMOJI_DATABASE: EmojiItem[] = [
  // Popular / High-Converting
  { emoji: '🔥', name: 'Fire / Hot Deal', category: 'popular', keywords: ['fire', 'hot', 'deal', 'popular', 'trending'] },
  { emoji: '⚡', name: 'Lightning / Fast Delivery', category: 'popular', keywords: ['lightning', 'fast', 'instant', 'flash', 'speed'] },
  { emoji: '💎', name: 'Diamond / VIP Premium', category: 'popular', keywords: ['diamond', 'vip', 'premium', 'gem', 'deluxe'] },
  { emoji: '🔑', name: 'Key / License Voucher', category: 'popular', keywords: ['key', 'license', 'voucher', 'access', 'code'] },
  { emoji: '🛒', name: 'Shopping Cart', category: 'popular', keywords: ['cart', 'shop', 'buy', 'order', 'store'] },
  { emoji: '📢', name: 'Loudspeaker / Broadcast', category: 'popular', keywords: ['loudspeaker', 'broadcast', 'announcement', 'notice', 'news'] },
  { emoji: '✅', name: 'Check Mark / In Stock', category: 'popular', keywords: ['check', 'success', 'done', 'available', 'stock'] },
  { emoji: '📦', name: 'Package / Instant Stock', category: 'popular', keywords: ['package', 'box', 'delivery', 'stock', 'inventory'] },
  { emoji: '🚀', name: 'Rocket / Boost', category: 'popular', keywords: ['rocket', 'launch', 'boost', 'fast', 'growth'] },
  { emoji: '💰', name: 'Money Bag / Big Discount', category: 'popular', keywords: ['money', 'bag', 'cash', 'discount', 'save'] },
  { emoji: '🎟️', name: 'Ticket / Promo Voucher', category: 'popular', keywords: ['ticket', 'coupon', 'promo', 'voucher', 'pass'] },
  { emoji: '📌', name: 'Pushpin / Important Note', category: 'popular', keywords: ['pin', 'pushpin', 'note', 'important', 'featured'] },

  // Shop & Pricing
  { emoji: '🛍️', name: 'Shopping Bags', category: 'shop', keywords: ['bags', 'shopping', 'sale', 'store'] },
  { emoji: '💳', name: 'Credit Card / Auto Pay', category: 'shop', keywords: ['card', 'payment', 'credit', 'autopay'] },
  { emoji: '💵', name: 'Dollar Banknote', category: 'shop', keywords: ['dollar', 'cash', 'bill', 'money'] },
  { emoji: '🏷️', name: 'Price Tag', category: 'shop', keywords: ['tag', 'price', 'label', 'discount'] },
  { emoji: '👑', name: 'Crown / Best Seller', category: 'shop', keywords: ['crown', 'king', 'bestseller', 'top'] },
  { emoji: '📲', name: 'Mobile Order / Telegram Bot', category: 'shop', keywords: ['phone', 'mobile', 'bot', 'telegram'] },
  { emoji: '🤑', name: 'Money Face / Bargain', category: 'shop', keywords: ['greedy', 'bargain', 'rich', 'profit'] },
  { emoji: '💸', name: 'Money Flying / Instant Refund', category: 'shop', keywords: ['flying', 'refund', 'spend', 'transfer'] },
  { emoji: '🏧', name: 'ATM / Wallet Balance', category: 'shop', keywords: ['atm', 'balance', 'wallet', 'crypto'] },
  { emoji: '💎', name: 'Jewel VIP', category: 'shop', keywords: ['jewel', 'vip', 'luxury'] },

  // Status & Urgency
  { emoji: '❌', name: 'Cross Mark / Out of Stock', category: 'status', keywords: ['cross', 'x', 'cancel', 'failed', 'out'] },
  { emoji: '⚠️', name: 'Warning Sign', category: 'status', keywords: ['warning', 'alert', 'caution', 'notice'] },
  { emoji: '🔔', name: 'Notification Bell', category: 'status', keywords: ['bell', 'alert', 'notify', 'subscribe'] },
  { emoji: '🚨', name: 'Siren / Flash Sale', category: 'status', keywords: ['siren', 'emergency', 'flash', 'urgent'] },
  { emoji: '⏳', name: 'Hourglass / Limited Time', category: 'status', keywords: ['hourglass', 'time', 'timer', 'ending', 'clock'] },
  { emoji: '🎯', name: 'Target Bullseye', category: 'status', keywords: ['target', 'goal', 'hit', 'bullseye'] },
  { emoji: '💯', name: '100 Points / Verified', category: 'status', keywords: ['100', 'hundred', 'perfect', 'verified', 'guaranteed'] },
  { emoji: '🌟', name: 'Glowing Star / Top Rated', category: 'status', keywords: ['star', 'glow', 'top', 'rating', 'review'] },
  { emoji: '💥', name: 'Collision / Price Slash', category: 'status', keywords: ['boom', 'slash', 'impact', 'explosion'] },
  { emoji: '🛑', name: 'Stop Sign', category: 'status', keywords: ['stop', 'halt', 'closed'] },
  { emoji: '🆕', name: 'NEW Badge', category: 'status', keywords: ['new', 'badge', 'fresh', 'latest'] },
  { emoji: '⏰', name: 'Alarm Clock / Last Chance', category: 'status', keywords: ['clock', 'alarm', 'last', 'chance'] },

  // Tech & Products
  { emoji: '💻', name: 'Laptop Computer', category: 'tech', keywords: ['laptop', 'pc', 'computer', 'software'] },
  { emoji: '🖥️', name: 'Desktop Monitor', category: 'tech', keywords: ['desktop', 'screen', 'monitor'] },
  { emoji: '📱', name: 'Smartphone', category: 'tech', keywords: ['phone', 'mobile', 'ios', 'android'] },
  { emoji: '🤖', name: 'Robot / AI Bot', category: 'tech', keywords: ['robot', 'bot', 'ai', 'automation'] },
  { emoji: '🔒', name: 'Locked / Secure Key', category: 'tech', keywords: ['lock', 'security', 'safe', 'private'] },
  { emoji: '🛡️', name: 'Shield / Warranty Guarantee', category: 'tech', keywords: ['shield', 'protection', 'warranty', 'guarantee'] },
  { emoji: '🌐', name: 'Globe / Global Access', category: 'tech', keywords: ['globe', 'web', 'vpn', 'global', 'internet'] },
  { emoji: '🎮', name: 'Video Game / Gaming Sub', category: 'tech', keywords: ['game', 'gaming', 'console', 'psn', 'xbox'] },
  { emoji: '🎬', name: 'Clapper / Streaming VIP', category: 'tech', keywords: ['movie', 'cinema', 'netflix', 'streaming'] },
  { emoji: '🍿', name: 'Popcorn', category: 'tech', keywords: ['popcorn', 'entertainment', 'shows'] },
  { emoji: '🎵', name: 'Musical Note / Spotify VIP', category: 'tech', keywords: ['music', 'spotify', 'audio', 'sound'] },
  { emoji: '📡', name: 'Satellite / Server Online', category: 'tech', keywords: ['satellite', 'server', 'online', 'cloud'] },
  { emoji: '🔌', name: 'Electric Plug / API Hub', category: 'tech', keywords: ['plug', 'api', 'connection', 'power'] },
  { emoji: '🧠', name: 'Brain / Generative AI', category: 'tech', keywords: ['brain', 'ai', 'gpt', 'claude', 'gemini'] },

  // Social & Communication
  { emoji: '💬', name: 'Speech Bubble / Chat Support', category: 'social', keywords: ['chat', 'message', 'support', 'help'] },
  { emoji: '🗨️', name: 'Left Speech Bubble', category: 'social', keywords: ['talk', 'dialogue', 'comment'] },
  { emoji: '📣', name: 'Megaphone / Announcement', category: 'social', keywords: ['megaphone', 'shout', 'news', 'update'] },
  { emoji: '📬', name: 'Open Mailbox', category: 'social', keywords: ['mailbox', 'inbox', 'deliver', 'mail'] },
  { emoji: '📩', name: 'Envelope with Arrow', category: 'social', keywords: ['email', 'letter', 'send', 'message'] },
  { emoji: '👥', name: 'User Group / Community', category: 'social', keywords: ['group', 'users', 'channel', 'community'] },
  { emoji: '👤', name: 'User Profile / Admin', category: 'social', keywords: ['user', 'profile', 'admin', 'account'] },
  { emoji: '🤝', name: 'Handshake / Partner Deal', category: 'social', keywords: ['handshake', 'deal', 'agreement', 'partner'] },
  { emoji: 'ℹ️', name: 'Information Source', category: 'social', keywords: ['info', 'help', 'guide', 'details'] },
  { emoji: '❓', name: 'Question Mark / FAQ', category: 'social', keywords: ['question', 'faq', 'help', 'query'] },
  { emoji: '🔍', name: 'Magnifying Glass', category: 'social', keywords: ['search', 'find', 'lookup', 'inspect'] },
  { emoji: '👉', name: 'Index Pointing Right', category: 'social', keywords: ['finger', 'point', 'click', 'link'] },
  { emoji: '👇', name: 'Index Pointing Down', category: 'social', keywords: ['down', 'below', 'button', 'link'] },
  { emoji: '➡️', name: 'Right Arrow', category: 'social', keywords: ['arrow', 'next', 'forward', 'go'] },
  { emoji: '🔗', name: 'Hyperlink', category: 'social', keywords: ['link', 'url', 'button', 'deep'] },

  // Celebration & Reactions
  { emoji: '🎉', name: 'Party Popper / Milestone', category: 'celebration', keywords: ['party', 'celebrate', 'event', 'bonus'] },
  { emoji: '🎁', name: 'Wrapped Gift / Freebie', category: 'celebration', keywords: ['gift', 'present', 'freebie', 'reward'] },
  { emoji: '✨', name: 'Sparkles / AI Magic', category: 'celebration', keywords: ['sparkles', 'magic', 'special', 'clean'] },
  { emoji: '🏆', name: 'Trophy / #1 Service', category: 'celebration', keywords: ['trophy', 'winner', 'award', 'top'] },
  { emoji: '🚩', name: 'Triangular Flag', category: 'celebration', keywords: ['flag', 'mark', 'checkpoint'] },
  { emoji: '👍', name: 'Thumbs Up', category: 'celebration', keywords: ['thumbs', 'up', 'like', 'approve', 'good'] },
  { emoji: '🙌', name: 'Raising Hands / Solved', category: 'celebration', keywords: ['hands', 'cheer', 'success', 'praise'] },
  { emoji: '👏', name: 'Clapping Hands', category: 'celebration', keywords: ['clap', 'applause', 'bravo'] },
  { emoji: '💖', name: 'Sparkling Heart / Loyal Customer', category: 'celebration', keywords: ['heart', 'love', 'loyal', 'favorite'] },
  { emoji: '🥇', name: '1st Place Medal', category: 'celebration', keywords: ['medal', 'gold', 'first', 'best'] },
];

interface EmojiPickerPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectEmoji: (emoji: string) => void;
  title?: string;
}

export const EmojiPickerPopup: React.FC<EmojiPickerPopupProps> = ({
  isOpen,
  onClose,
  onSelectEmoji,
  title = 'Telegram Emoji Selection Hub',
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedEmoji, setCopiedEmoji] = useState<string | null>(null);

  const categories = [
    { id: 'all', label: 'ALL EMOJIS' },
    { id: 'popular', label: '🔥 POPULAR' },
    { id: 'shop', label: '🛒 SHOP & DEALS' },
    { id: 'status', label: '✅ STATUS & BADGES' },
    { id: 'tech', label: '💻 TECH & LICENSES' },
    { id: 'social', label: '💬 SOCIAL & LINKS' },
    { id: 'celebration', label: '🎉 CELEBRATION' },
  ];

  const filteredEmojis = useMemo(() => {
    return TELEGRAM_EMOJI_DATABASE.filter((item) => {
      // Category match
      if (activeCategory !== 'all' && item.category !== activeCategory) {
        return false;
      }
      // Search query match
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = item.name.toLowerCase().includes(q);
        const matchEmoji = item.emoji.includes(q);
        const matchKeyword = item.keywords.some((k) => k.toLowerCase().includes(q));
        if (!matchName && !matchEmoji && !matchKeyword) {
          return false;
        }
      }
      return true;
    });
  }, [activeCategory, searchQuery]);

  const handleEmojiClick = (item: EmojiItem) => {
    onSelectEmoji(item.emoji);
    setCopiedEmoji(item.emoji);
    setTimeout(() => setCopiedEmoji(null), 1500);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 font-mono animate-fade-in">
      <div className="bg-[#141414] border-2 border-amber-400 text-white w-full max-w-lg shadow-2xl space-y-4 overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="bg-[#1C1C1C] p-4 border-b border-[#2D2D2D] flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-2">
            <Smile className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-sm uppercase text-amber-400 tracking-wider">
              {title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white bg-[#2A2A2A] hover:bg-[#383838] p-1.5 cursor-pointer border border-[#444] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 space-y-3 flex-1 overflow-y-auto">
          {/* Search Field */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Search emojis by name, keyword (e.g., cart, key, fire, check, star)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0A0A0A] text-white border border-[#383838] pl-9 pr-8 py-2 text-xs font-mono focus:outline-none focus:border-amber-400"
              autoFocus
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 text-gray-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1 border-b border-[#2D2D2D] pb-2 text-[10px]">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-2 py-1 font-bold border transition-colors cursor-pointer ${
                  activeCategory === cat.id
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-[#222] text-gray-300 border-[#333] hover:bg-[#333]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Insertion Toast Indicator */}
          {copiedEmoji && (
            <div className="bg-amber-400/20 border border-amber-400/50 text-amber-300 text-xs px-3 py-1.5 flex items-center space-x-2 animate-bounce">
              <Check className="w-4 h-4 text-amber-400" />
              <span>Inserted emoji <strong>{copiedEmoji}</strong> into editor!</span>
            </div>
          )}

          {/* Emoji Grid */}
          <div className="bg-[#0A0A0A] border border-[#2D2D2D] p-3 rounded-none min-h-[200px]">
            {filteredEmojis.length > 0 ? (
              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                {filteredEmojis.map((item, idx) => (
                  <button
                    key={`${item.emoji}-${idx}`}
                    onClick={() => handleEmojiClick(item)}
                    title={`${item.name} (${item.emoji})`}
                    className="bg-[#181818] hover:bg-amber-400/20 hover:border-amber-400 border border-[#2A2A2A] p-2 text-xl flex flex-col items-center justify-center transition-all cursor-pointer group relative active:scale-95"
                  >
                    <span>{item.emoji}</span>
                    <span className="opacity-0 group-hover:opacity-100 absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full bg-black text-amber-300 text-[9px] px-1 py-0.5 whitespace-nowrap z-20 pointer-events-none border border-amber-400/40">
                      {item.name}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-gray-500 text-xs italic">
                No emojis match "{searchQuery}". Try another keyword or reset category filter.
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#1C1C1C] p-3 border-t border-[#2D2D2D] flex items-center justify-between text-[11px] text-gray-400 shrink-0">
          <span className="flex items-center space-x-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Click any emoji to insert directly into active text editor</span>
          </span>
          <button
            onClick={onClose}
            className="bg-[#2A2A2A] hover:bg-[#383838] text-white px-3 py-1 font-bold border border-[#444] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
