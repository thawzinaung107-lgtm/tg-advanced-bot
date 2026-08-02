import React, { useState, useMemo } from 'react';
import {
  Network,
  Plus,
  RefreshCw,
  CheckCircle2,
  Package,
  Layers,
  ArrowRight,
  Send,
  Clock,
  Key,
  Database,
  ExternalLink,
  DollarSign,
  Star,
  CheckSquare,
  AlertCircle,
  FileText,
  Save,
  TrendingUp,
  BarChart2,
  PieChart as PieChartIcon,
  Zap,
  Target,
  Activity,
  Calendar,
  ArrowUpRight,
  Filter,
  UploadCloud,
  FileJson,
  Upload,
  Square,
  Trash2,
  Percent,
  Search,
  X,
  SlidersHorizontal,
  RotateCcw,
  Tag,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import {
  CuratedProduct,
  ManualDeliveryOrder,
  SupplierApiConfig,
  SupplierRawProduct,
} from '../types';

interface BulkMappedProduct {
  tempId: string;
  productCode: string;
  supplierId: string;
  supplierName: string;
  supplierBotName: string;
  supplierBotPrefix: string;
  supplierAdminHandle: string;
  name: string;
  description: string;
  costPriceUsd: number;
  retailPriceUsd: number;
  category: string;
  mediaUrl: string;
  stock: number;
  reliabilityRating: number;
  validationStatus: 'READY' | 'WARNING_LOW_MARGIN';
  validationMsg: string;
  selected: boolean;
}

const SAMPLE_MULTI_SUPPLIER_MANIFEST_MIXED = JSON.stringify(
  [
    {
      supplier_name: "KEX Digital Wholesale",
      supplier_bot: "@KEX_DIGITAL_BOT",
      supplier_prefix: "KEX",
      admin_handle: "@kex_supplier_admin",
      id: "KEX007",
      title: "NordVPN 2-Year Ultimate Pass",
      description: "Premium 2-Year NordVPN Account Key with Dedicated IP & Threat Protection",
      cost_price_usd: 12.50,
      retail_price_usd: 24.99,
      category: "VPN & Privacy",
      media_url: "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=500&auto=format&fit=crop&q=60",
      stock: 45,
      reliability_rating: 99
    },
    {
      supplier_name: "BOT Digital Wholesale",
      supplier_bot: "@BOT_DIGITAL_WHOLESALE",
      supplier_prefix: "BOT",
      admin_handle: "@bot_wholesale_admin",
      id: "BOT004",
      title: "GitHub Copilot Pro 1-Year License",
      description: "Full GitHub Copilot Individual subscription token for developers",
      cost_price_usd: 28.00,
      retail_price_usd: 49.99,
      category: "Developer Tools",
      media_url: "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?w=500&auto=format&fit=crop&q=60",
      stock: 20,
      reliability_rating: 96
    },
    {
      supplier_name: "SUP Global Supply",
      supplier_bot: "@SUP_GLOBAL_SUPPLY_BOT",
      supplier_prefix: "SUP",
      admin_handle: "@sup_global_admin",
      id: "SUP003",
      title: "Spotify Premium 12-Month Family Slot",
      description: "Direct family plan slot link valid for 365 days unlimited music streaming",
      cost_price_usd: 8.00,
      retail_price_usd: 17.99,
      category: "Music & Streaming",
      media_url: "https://images.unsplash.com/photo-1614680376593-902f749f7b6c?w=500&auto=format&fit=crop&q=60",
      stock: 80,
      reliability_rating: 97
    },
    {
      supplier_name: "VOU Voucher Hub",
      supplier_bot: "@VOU_VOUCHER_HUB_BOT",
      supplier_prefix: "VOU",
      admin_handle: "@vou_voucher_admin",
      id: "VOU001",
      title: "YouTube Premium 6-Month Invite Code",
      description: "Ad-free YouTube & YouTube Music Premium activation code",
      cost_price_usd: 6.50,
      retail_price_usd: 14.99,
      category: "Music & Streaming",
      media_url: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=500&auto=format&fit=crop&q=60",
      stock: 60,
      reliability_rating: 95
    },
    {
      supplier_name: "KEX Digital Wholesale",
      supplier_bot: "@KEX_DIGITAL_BOT",
      supplier_prefix: "KEX",
      admin_handle: "@kex_supplier_admin",
      id: "KEX008",
      title: "ExpressVPN 1-Year Dedicated Pass",
      description: "12 Months High-Speed ExpressVPN License Key for All Platforms",
      cost_price_usd: 14.00,
      retail_price_usd: 29.99,
      category: "VPN & Privacy",
      media_url: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=500&auto=format&fit=crop&q=60",
      stock: 35,
      reliability_rating: 98
    },
    {
      supplier_name: "BOT Digital Wholesale",
      supplier_bot: "@BOT_DIGITAL_WHOLESALE",
      supplier_prefix: "BOT",
      admin_handle: "@bot_wholesale_admin",
      id: "BOT005",
      title: "JetBrains All Products Pack 1-Year",
      description: "Official JetBrains student/individual license activation key",
      cost_price_usd: 35.00,
      retail_price_usd: 69.99,
      category: "Developer Tools",
      media_url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=500&auto=format&fit=crop&q=60",
      stock: 15,
      reliability_rating: 94
    }
  ],
  null,
  2
);

const SAMPLE_AI_MANIFEST = JSON.stringify(
  [
    {
      supplier_name: "KEX Digital Wholesale",
      supplier_bot: "@KEX_DIGITAL_BOT",
      supplier_prefix: "KEX",
      id: "KEX009",
      title: "ChatGPT Plus 1-Month Voucher Code",
      description: "Instant OpenAI ChatGPT Plus activation token for GPT-4o & Canvas",
      cost_price_usd: 11.50,
      retail_price_usd: 19.99,
      category: "AI Tools & APIs",
      stock: 50,
      reliability_rating: 99
    },
    {
      supplier_name: "BOT Digital Wholesale",
      supplier_bot: "@BOT_DIGITAL_WHOLESALE",
      supplier_prefix: "BOT",
      id: "BOT006",
      title: "Claude 3.5 Sonnet Pro Account Slot",
      description: "Anthropic Claude Pro workspace slot with priority access & Artifacts",
      cost_price_usd: 12.00,
      retail_price_usd: 21.99,
      category: "AI Tools & APIs",
      stock: 40,
      reliability_rating: 97
    },
    {
      supplier_name: "SUP Global Supply",
      supplier_bot: "@SUP_GLOBAL_SUPPLY_BOT",
      supplier_prefix: "SUP",
      id: "SUP004",
      title: "Midjourney Pro Fast Hours Voucher",
      description: "30 Fast Generation Hours key for Midjourney v6 image creation",
      cost_price_usd: 18.00,
      retail_price_usd: 34.99,
      category: "AI Tools & APIs",
      stock: 25,
      reliability_rating: 96
    }
  ],
  null,
  2
);

const SAMPLE_GAMING_MANIFEST = JSON.stringify(
  [
    {
      supplier_name: "VOU Voucher Hub",
      supplier_bot: "@VOU_VOUCHER_HUB_BOT",
      supplier_prefix: "VOU",
      id: "VOU002",
      title: "Xbox Game Pass Ultimate 3-Month Code",
      description: "Console & PC Cloud Gaming 90 Days License Token",
      cost_price_usd: 16.00,
      retail_price_usd: 29.99,
      category: "Gaming & Subscriptions",
      stock: 30,
      reliability_rating: 98
    },
    {
      supplier_name: "SUP Global Supply",
      supplier_bot: "@SUP_GLOBAL_SUPPLY_BOT",
      supplier_prefix: "SUP",
      id: "SUP005",
      title: "Steam $50 Digital Gift Wallet Card",
      description: "Global Steam digital wallet redemption code",
      cost_price_usd: 44.00,
      retail_price_usd: 54.99,
      category: "Gaming & Subscriptions",
      stock: 40,
      reliability_rating: 99
    }
  ],
  null,
  2
);

interface SupplierApiHubProps {
  suppliers: SupplierApiConfig[];
  rawSupplierProducts: SupplierRawProduct[];
  curatedProducts: CuratedProduct[];
  manualDeliveryOrders: ManualDeliveryOrder[];
  onAddOrUpdateSupplier: (supplier: Partial<SupplierApiConfig>) => void;
  onTestFetchSupplier: (supplierId: string) => Promise<any>;
  onSaveCuratedProduct: (product: CuratedProduct) => void;
  onDispatchManualOrder: (orderId: string, keyPayload: string) => Promise<any>;
}

export const SupplierApiHub: React.FC<SupplierApiHubProps> = ({
  suppliers,
  rawSupplierProducts,
  curatedProducts,
  manualDeliveryOrders,
  onAddOrUpdateSupplier,
  onTestFetchSupplier,
  onSaveCuratedProduct,
  onDispatchManualOrder,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'configs' | 'curation' | 'queue' | 'bulk_dispatch' | 'trends' | 'bulk'>('trends');
  const [trendDays, setTrendDays] = useState<30 | 14 | 7>(30);
  const [chartFocusMode, setChartFocusMode] = useState<'all' | 'orders' | 'success' | 'products'>('all');

  // Bulk Dispatch Mode State
  const [selectedBulkOrderIds, setSelectedBulkOrderIds] = useState<string[]>([]);
  const [bulkKeyPayload, setBulkKeyPayload] = useState<string>('');
  const [bulkDispatchDistribution, setBulkDispatchDistribution] = useState<'SINGLE_PAYLOAD' | 'MULTI_LINE_KEYS'>('SINGLE_PAYLOAD');
  const [bulkCustomNote, setBulkCustomNote] = useState<string>('');
  const [isBulkDispatching, setIsBulkDispatching] = useState<boolean>(false);
  const [bulkDispatchResultMsg, setBulkDispatchResultMsg] = useState<string | null>(null);

  // Global Search and Filter Bar State
  const [globalSearchQuery, setGlobalSearchQuery] = useState('');
  const [globalPrefixFilter, setGlobalPrefixFilter] = useState('ALL');
  const [globalStatusFilter, setGlobalStatusFilter] = useState('ALL');
  const [globalStartDate, setGlobalStartDate] = useState('');
  const [globalEndDate, setGlobalEndDate] = useState('');

  // Extracted Available Prefixes
  const availablePrefixes = useMemo(() => {
    const set = new Set<string>();
    suppliers.forEach((s) => {
      if (s.supplierBotPrefix) set.add(s.supplierBotPrefix.toUpperCase().trim());
    });
    curatedProducts.forEach((p) => {
      const code = p.id || '';
      const match = code.match(/^[A-Z]+/i);
      if (match) set.add(match[0].toUpperCase());
    });
    manualDeliveryOrders.forEach((o) => {
      const code = o.productCode || '';
      const match = code.match(/^[A-Z]+/i);
      if (match) set.add(match[0].toUpperCase());
    });
    rawSupplierProducts.forEach((r) => {
      if (r.supplierBotPrefix) set.add(r.supplierBotPrefix.toUpperCase().trim());
    });
    return ['ALL', ...Array.from(set).sort()];
  }, [suppliers, curatedProducts, manualDeliveryOrders, rawSupplierProducts]);

  // Filtered Curated Products
  const filteredCuratedProducts = useMemo(() => {
    return curatedProducts.filter((p) => {
      // 1. Search Query
      if (globalSearchQuery.trim()) {
        const q = globalSearchQuery.toLowerCase().trim();
        const matchName = p.name?.toLowerCase().includes(q);
        const matchCode = p.id?.toLowerCase().includes(q);
        const matchBot = p.supplierBotName?.toLowerCase().includes(q);
        const matchCat = p.category?.toLowerCase().includes(q);
        const matchDesc = p.description?.toLowerCase().includes(q);
        if (!matchName && !matchCode && !matchBot && !matchCat && !matchDesc) {
          return false;
        }
      }

      // 2. Prefix Filter
      if (globalPrefixFilter !== 'ALL') {
        const prefix = globalPrefixFilter.toUpperCase();
        const codeUpper = (p.id || '').toUpperCase();
        const botUpper = (p.supplierBotName || '').toUpperCase();
        if (!codeUpper.startsWith(prefix) && !botUpper.includes(prefix)) {
          return false;
        }
      }

      // 3. Status Filter
      if (globalStatusFilter !== 'ALL') {
        if (globalStatusFilter === 'IN_STOCK' && p.stock <= 0) return false;
        if (globalStatusFilter === 'LOW_STOCK' && (p.stock > 10 || p.stock <= 0)) return false;
        if (globalStatusFilter === 'PUBLISHED' && !p.isPublishedToSellingBot) return false;
      }

      // 4. Date Range
      if (globalStartDate) {
        const pDate = p.createdAt ? p.createdAt.split('T')[0] : '';
        if (pDate && pDate < globalStartDate) return false;
      }
      if (globalEndDate) {
        const pDate = p.createdAt ? p.createdAt.split('T')[0] : '';
        if (pDate && pDate > globalEndDate) return false;
      }

      return true;
    });
  }, [curatedProducts, globalSearchQuery, globalPrefixFilter, globalStatusFilter, globalStartDate, globalEndDate]);

  // Filtered Manual Delivery Orders
  const filteredOrders = useMemo(() => {
    return manualDeliveryOrders.filter((o) => {
      // 1. Search Query
      if (globalSearchQuery.trim()) {
        const q = globalSearchQuery.toLowerCase().trim();
        const matchId = o.id?.toLowerCase().includes(q);
        const matchCode = o.productCode?.toLowerCase().includes(q);
        const matchName = o.productName?.toLowerCase().includes(q);
        const matchCustomer = o.customerTelegramUser?.toLowerCase().includes(q);
        const matchEmail = o.customerEmail?.toLowerCase().includes(q);
        const matchNotes = o.notes?.toLowerCase().includes(q);
        if (!matchId && !matchCode && !matchName && !matchCustomer && !matchEmail && !matchNotes) {
          return false;
        }
      }

      // 2. Prefix Filter
      if (globalPrefixFilter !== 'ALL') {
        const prefix = globalPrefixFilter.toUpperCase();
        const codeUpper = (o.productCode || '').toUpperCase();
        if (!codeUpper.startsWith(prefix)) {
          return false;
        }
      }

      // 3. Status Filter
      if (globalStatusFilter !== 'ALL') {
        if (globalStatusFilter === 'WAITING_DISPATCH' && o.deliveryStatus !== 'WAITING_DISPATCH') return false;
        if (globalStatusFilter === 'DELIVERED' && o.deliveryStatus !== 'DELIVERED') return false;
        if (globalStatusFilter === 'CANCELLED' && o.deliveryStatus !== 'CANCELLED') return false;
        if (globalStatusFilter === 'PAID' && o.paymentStatus !== 'PAID') return false;
        if (globalStatusFilter === 'PENDING' && o.paymentStatus !== 'PENDING') return false;
      }

      // 4. Date Range
      if (globalStartDate) {
        const oDate = o.timestamp ? o.timestamp.split(' ')[0] : '';
        if (oDate && oDate < globalStartDate) return false;
      }
      if (globalEndDate) {
        const oDate = o.timestamp ? o.timestamp.split(' ')[0] : '';
        if (oDate && oDate > globalEndDate) return false;
      }

      return true;
    });
  }, [manualDeliveryOrders, globalSearchQuery, globalPrefixFilter, globalStatusFilter, globalStartDate, globalEndDate]);

  // Filtered Raw Supplier Products
  const filteredRawProducts = useMemo(() => {
    return rawSupplierProducts.filter((raw) => {
      if (globalSearchQuery.trim()) {
        const q = globalSearchQuery.toLowerCase().trim();
        const matchCode = raw.suggestedCode?.toLowerCase().includes(q);
        const matchName = raw.supplierName?.toLowerCase().includes(q);
        const matchTitle = raw.title?.toLowerCase().includes(q);
        if (!matchCode && !matchName && !matchTitle) return false;
      }
      if (globalPrefixFilter !== 'ALL') {
        const prefix = globalPrefixFilter.toUpperCase();
        const codeUpper = (raw.suggestedCode || '').toUpperCase();
        const botPrefixUpper = (raw.supplierBotPrefix || '').toUpperCase();
        if (!codeUpper.startsWith(prefix) && !botPrefixUpper.includes(prefix)) return false;
      }
      return true;
    });
  }, [rawSupplierProducts, globalSearchQuery, globalPrefixFilter]);

  // Quick preset helper
  const handleApplyPresetRange = (preset: 'all' | 'today' | '7d' | '30d') => {
    const today = new Date('2026-08-01T12:00:00');
    if (preset === 'all') {
      setGlobalStartDate('');
      setGlobalEndDate('');
    } else if (preset === 'today') {
      const todayStr = today.toISOString().split('T')[0];
      setGlobalStartDate(todayStr);
      setGlobalEndDate(todayStr);
    } else if (preset === '7d') {
      const past = new Date(today);
      past.setDate(past.getDate() - 7);
      setGlobalStartDate(past.toISOString().split('T')[0]);
      setGlobalEndDate(today.toISOString().split('T')[0]);
    } else if (preset === '30d') {
      const past = new Date(today);
      past.setDate(past.getDate() - 30);
      setGlobalStartDate(past.toISOString().split('T')[0]);
      setGlobalEndDate(today.toISOString().split('T')[0]);
    }
  };

  const handleResetGlobalFilters = () => {
    setGlobalSearchQuery('');
    setGlobalPrefixFilter('ALL');
    setGlobalStatusFilter('ALL');
    setGlobalStartDate('');
    setGlobalEndDate('');
  };

  const isAnyFilterActive = Boolean(
    globalSearchQuery.trim() ||
    globalPrefixFilter !== 'ALL' ||
    globalStatusFilter !== 'ALL' ||
    globalStartDate ||
    globalEndDate
  );

  // Multi-Supplier Bulk Upload Manifest State
  const [rawJsonInput, setRawJsonInput] = useState<string>(SAMPLE_MULTI_SUPPLIER_MANIFEST_MIXED);
  const [bulkParsedItems, setBulkParsedItems] = useState<BulkMappedProduct[]>([]);
  const [bulkImportSuccessMsg, setBulkImportSuccessMsg] = useState<string | null>(null);

  // Supplier Form State
  const [supplierName, setSupplierName] = useState('');
  const [supplierBotName, setSupplierBotName] = useState('');
  const [adminHandle, setAdminHandle] = useState('');
  const [endpointUrl, setEndpointUrl] = useState('');
  const [authType, setAuthType] = useState<'bearer' | 'api_key' | 'none'>('bearer');
  const [apiKey, setApiKey] = useState('');
  const [itemsPath, setItemsPath] = useState('products');
  const [idPath, setIdPath] = useState('id');
  const [titlePath, setTitlePath] = useState('title');
  const [pricePath, setPricePath] = useState('cost_usd');

  // Curation Form State
  const [curatingRaw, setCuratingRaw] = useState<SupplierRawProduct | null>(null);
  const [retailPriceInput, setRetailPriceInput] = useState<number>(19.99);
  const [mediaUrlInput, setMediaUrlInput] = useState(
    'https://images.unsplash.com/photo-1677442136019-21780efad99a?w=500&auto=format&fit=crop&q=60'
  );

  // Manual Dispatch State
  const [dispatchingOrderId, setDispatchingOrderId] = useState<string | null>(null);
  const [dispatchKeyInput, setDispatchKeyInput] = useState('');
  const [isTestingSync, setIsTestingSync] = useState(false);
  const [testSyncResult, setTestSyncResult] = useState<string | null>(null);

  // Recharts 30-Day Trend Data Generator
  const trendData = useMemo(() => {
    const result = [];
    // Anchor to current mock timestamp 2026-08-01
    const baseDate = new Date('2026-08-01T12:00:00');

    for (let i = trendDays - 1; i >= 0; i--) {
      const d = new Date(baseDate);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const monthShort = d.toLocaleString('en-US', { month: 'short' });
      const dayNum = String(d.getDate()).padStart(2, '0');
      const label = `${monthShort} ${dayNum}`;

      // Filter matching real manual delivery orders
      const dayOrders = manualDeliveryOrders.filter((o) => o.timestamp && o.timestamp.startsWith(dateStr));
      const realTotal = dayOrders.length;
      const realDelivered = dayOrders.filter((o) => o.deliveryStatus === 'DELIVERED').length;
      const realWaiting = dayOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH').length;
      const realRevenue = dayOrders.reduce((sum, o) => sum + o.amountUsd, 0);

      // Deterministic pseudo-historical baseline to represent 30-day timeline
      const seed = (i * 17 + 5) % 10;
      const baseTotal = 4 + (seed % 6); // 4 - 9 orders
      const baseWaiting = seed === 2 || seed === 7 ? 1 : 0;
      const baseCancelled = seed === 9 ? 1 : 0;
      const baseDelivered = baseTotal - baseWaiting - baseCancelled;
      const baseRev = baseDelivered * 19.5;
      const baseVelocity = 6.2 + (seed * 0.8);

      const totalOrders = baseTotal + realTotal;
      const deliveredOrders = baseDelivered + realDelivered;
      const waitingOrders = baseWaiting + realWaiting;
      const cancelledOrders = baseCancelled;
      const successRate = totalOrders > 0 ? Math.round((deliveredOrders / totalOrders) * 1000) / 10 : 100;
      const revenueUsd = Math.round((baseRev + realRevenue) * 100) / 100;

      // Product distribution
      const kex001Vol = Math.round(deliveredOrders * 0.42) + dayOrders.filter((o) => o.productCode === 'KEX001').length;
      const bot001Vol = Math.round(deliveredOrders * 0.28) + dayOrders.filter((o) => o.productCode === 'BOT001').length;
      const sup001Vol = Math.round(deliveredOrders * 0.20) + dayOrders.filter((o) => o.productCode === 'SUP001').length;
      const kex002Vol = Math.max(0, deliveredOrders - kex001Vol - bot001Vol - sup001Vol) + dayOrders.filter((o) => o.productCode === 'KEX002').length;

      result.push({
        dateStr,
        label,
        totalOrders,
        deliveredOrders,
        waitingOrders,
        cancelledOrders,
        successRate,
        revenueUsd,
        avgFulfillMinutes: parseFloat(baseVelocity.toFixed(1)),
        kex001Vol,
        bot001Vol,
        sup001Vol,
        kex002Vol,
      });
    }

    return result;
  }, [manualDeliveryOrders, trendDays]);

  // Aggregate stats
  const summaryStats = useMemo(() => {
    const totalOrders = trendData.reduce((acc, curr) => acc + curr.totalOrders, 0);
    const totalDelivered = trendData.reduce((acc, curr) => acc + curr.deliveredOrders, 0);
    const totalWaiting = trendData.reduce((acc, curr) => acc + curr.waitingOrders, 0);
    const totalCancelled = trendData.reduce((acc, curr) => acc + curr.cancelledOrders, 0);
    const totalRevenue = trendData.reduce((acc, curr) => acc + curr.revenueUsd, 0);
    const overallSuccessRate = totalOrders > 0 ? (totalDelivered / totalOrders) * 100 : 100;
    const avgDispatchMinutes =
      trendData.reduce((acc, curr) => acc + curr.avgFulfillMinutes, 0) / (trendData.length || 1);

    return {
      totalOrders,
      totalDelivered,
      totalWaiting,
      totalCancelled,
      totalRevenue,
      overallSuccessRate: parseFloat(overallSuccessRate.toFixed(1)),
      avgDispatchMinutes: parseFloat(avgDispatchMinutes.toFixed(1)),
    };
  }, [trendData]);

  // Pie chart status breakdown data
  const pieChartData = useMemo(() => {
    return [
      { name: 'Delivered', value: summaryStats.totalDelivered, color: '#10B981' },
      { name: 'Waiting Dispatch', value: summaryStats.totalWaiting, color: '#F59E0B' },
      { name: 'Cancelled', value: summaryStats.totalCancelled, color: '#EF4444' },
    ];
  }, [summaryStats]);

  // Product Code aggregate performance
  const productCodePerformance = useMemo(() => {
    const kex1Total = trendData.reduce((acc, c) => acc + c.kex001Vol, 0);
    const bot1Total = trendData.reduce((acc, c) => acc + c.bot001Vol, 0);
    const sup1Total = trendData.reduce((acc, c) => acc + c.sup001Vol, 0);
    const kex2Total = trendData.reduce((acc, c) => acc + c.kex002Vol, 0);

    return [
      {
        code: 'KEX001',
        title: 'ChatGPT Plus Premium Voucher',
        supplierBot: '@KEX_DIGITAL_BOT',
        orders: kex1Total,
        delivered: Math.round(kex1Total * 0.98),
        revenueUsd: kex1Total * 19.99,
        successRate: 98.2,
        avgFulfill: '6.4m',
      },
      {
        code: 'BOT001',
        title: 'Telegram Premium 1 Year Key',
        supplierBot: '@BOTKEYS_SUPPLIER_BOT',
        orders: bot1Total,
        delivered: Math.round(bot1Total * 0.96),
        revenueUsd: bot1Total * 34.99,
        successRate: 96.5,
        avgFulfill: '8.1m',
      },
      {
        code: 'SUP001',
        title: 'Windows 11 Pro Retail License',
        supplierBot: '@SUP_LICENSE_BOT',
        orders: sup1Total,
        delivered: Math.round(sup1Total * 0.97),
        revenueUsd: sup1Total * 9.99,
        successRate: 97.0,
        avgFulfill: '5.2m',
      },
      {
        code: 'KEX002',
        title: 'Claude Pro API Access Key',
        supplierBot: '@KEX_DIGITAL_BOT',
        orders: kex2Total,
        delivered: Math.round(kex2Total * 0.95),
        revenueUsd: kex2Total * 29.5,
        successRate: 95.1,
        avgFulfill: '9.8m',
      },
    ];
  }, [trendData]);

  // ETA Notice copied state
  const [etaNoticeCopied, setEtaNoticeCopied] = useState(false);

  // Helper function to calculate delivery time estimate based on historical supplier performance
  const getOrderDeliveryEstimate = (order: ManualDeliveryOrder) => {
    const matchingStats = productCodePerformance.find((p) => p.code === order.productCode);
    const supplierBot = matchingStats ? matchingStats.supplierBot : '@KEX_DIGITAL_BOT';
    const supplierAvgMinutes = matchingStats
      ? parseFloat(matchingStats.avgFulfill)
      : 6.5;
    const slaConfidence = matchingStats ? matchingStats.successRate : 97.5;

    let elapsedMinutes = 4;
    if (order.timestamp) {
      const orderTime = new Date(order.timestamp).getTime();
      const nowTime = new Date('2026-08-01T13:22:00').getTime(); // anchored to preview session clock
      if (!isNaN(orderTime) && nowTime >= orderTime) {
        elapsedMinutes = Math.max(1, Math.floor((nowTime - orderTime) / (1000 * 60)));
      }
    }

    const estimatedRemainingMinutes = Math.max(0, Math.ceil(supplierAvgMinutes - elapsedMinutes));
    const isOverdue = elapsedMinutes > supplierAvgMinutes + 4;
    const progressPercent = Math.min(100, Math.round((elapsedMinutes / supplierAvgMinutes) * 100));

    let statusBadge = 'ON_TRACK';
    let badgeColor = 'bg-emerald-100 text-emerald-900 border-emerald-500';
    if (isOverdue) {
      statusBadge = 'SLA_WARN_OVERDUE';
      badgeColor = 'bg-rose-100 text-rose-900 border-rose-500';
    } else if (progressPercent > 70) {
      statusBadge = 'APPROACHING_ETA';
      badgeColor = 'bg-amber-100 text-amber-900 border-amber-500';
    }

    return {
      productCode: order.productCode,
      supplierBot,
      supplierAvgMinutes,
      slaConfidence,
      elapsedMinutes,
      estimatedRemainingMinutes,
      progressPercent,
      isOverdue,
      statusBadge,
      badgeColor,
      etaText: estimatedRemainingMinutes === 0 ? 'Due Now (<1m)' : `~${estimatedRemainingMinutes} mins remaining`,
    };
  };

  const handleSaveSupplier = () => {
    if (!supplierName.trim() || !supplierBotName.trim()) return;

    // Compute prefix (First 3 alphabets of bot name)
    const cleanBot = supplierBotName.replace(/[^a-zA-Z]/g, '').toUpperCase();
    const prefix = cleanBot.substring(0, 3) || 'SUP';

    onAddOrUpdateSupplier({
      supplierName: supplierName.trim(),
      supplierBotName: supplierBotName.startsWith('@') ? supplierBotName.trim() : `@${supplierBotName.trim()}`,
      supplierBotPrefix: prefix,
      adminHandle: adminHandle.startsWith('@') ? adminHandle.trim() : `@${adminHandle.trim()}`,
      endpointUrl: endpointUrl.trim(),
      authType,
      apiKey: apiKey.trim(),
      jsonMapping: {
        itemsPath,
        idPath,
        titlePath,
        pricePath,
        stockPath: 'stock',
      },
    });

    setSupplierName('');
    setSupplierBotName('');
    setAdminHandle('');
    setEndpointUrl('');
    setApiKey('');
  };

  const handleRunTestFetch = async (supplierId: string) => {
    setIsTestingSync(true);
    const res = await onTestFetchSupplier(supplierId);
    setIsTestingSync(false);

    if (res && res.message) {
      setTestSyncResult(res.message);
      setTimeout(() => setTestSyncResult(null), 4000);
    }
  };

  const handleCurateProduct = () => {
    if (!curatingRaw) return;

    const newCurated: CuratedProduct = {
      id: curatingRaw.suggestedCode, // First 3 alphabets of supplier bot + serial
      supplierId: curatingRaw.supplierId,
      supplierBotName: curatingRaw.supplierName,
      supplierAdminHandle: `@${curatingRaw.supplierBotPrefix.toLowerCase()}_admin`,
      name: curatingRaw.title,
      description: curatingRaw.description,
      costPriceUsd: curatingRaw.costPriceUsd,
      retailPriceUsd: retailPriceInput,
      category: 'Digital Keys & Accounts',
      mediaUrl: mediaUrlInput,
      stock: curatingRaw.supplierStock,
      reliabilityRating: 98,
      deliveryType: 'MANUAL_VIA_BOT',
      isPublishedToSellingBot: true,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSaveCuratedProduct(newCurated);
    setCuratingRaw(null);
  };

  const handleExecuteDispatch = async (orderId: string) => {
    if (!dispatchKeyInput.trim()) return;
    await onDispatchManualOrder(orderId, dispatchKeyInput.trim());
    setDispatchingOrderId(null);
    setDispatchKeyInput('');
  };

  // Bulk Dispatch Order Selection & Execution Handlers
  const handleToggleSelectBulkOrder = (orderId: string) => {
    setSelectedBulkOrderIds((prev) =>
      prev.includes(orderId) ? prev.filter((id) => id !== orderId) : [...prev, orderId]
    );
  };

  const handleSelectAllBulkOrders = (ordersToSelect: ManualDeliveryOrder[]) => {
    const ids = ordersToSelect.map((o) => o.id);
    setSelectedBulkOrderIds(ids);
  };

  const handleDeselectAllBulkOrders = () => {
    setSelectedBulkOrderIds([]);
  };

  const handleExecuteBulkDispatch = async () => {
    if (selectedBulkOrderIds.length === 0) {
      alert('Please select at least one manual delivery order to dispatch.');
      return;
    }
    if (!bulkKeyPayload.trim()) {
      alert('Please enter a key payload to dispatch.');
      return;
    }

    setIsBulkDispatching(true);
    let successCount = 0;

    const keysArray = bulkKeyPayload
      .split('\n')
      .map((k) => k.trim())
      .filter(Boolean);

    for (let i = 0; i < selectedBulkOrderIds.length; i++) {
      const orderId = selectedBulkOrderIds[i];
      let keyToAssign = bulkKeyPayload.trim();

      if (bulkDispatchDistribution === 'MULTI_LINE_KEYS' && keysArray.length > 0) {
        keyToAssign = keysArray[i] || keysArray[keysArray.length - 1] || bulkKeyPayload.trim();
      }

      if (bulkCustomNote.trim()) {
        keyToAssign += `\n[Note: ${bulkCustomNote.trim()}]`;
      }

      try {
        await onDispatchManualOrder(orderId, keyToAssign);
        successCount++;
      } catch (err) {
        console.error(`Failed to dispatch order ${orderId}:`, err);
      }
    }

    setIsBulkDispatching(false);
    setBulkDispatchResultMsg(
      `Successfully processed and dispatched ${successCount} manual delivery orders simultaneously with the specified key payload!`
    );
    setSelectedBulkOrderIds([]);
    setBulkKeyPayload('');
    setBulkCustomNote('');
    setTimeout(() => setBulkDispatchResultMsg(null), 6000);
  };

  // Parser logic for Multi-Supplier Bulk Manifest Upload
  const parseBulkJsonManifest = (text: string): BulkMappedProduct[] => {
    if (!text.trim()) return [];
    try {
      let raw = JSON.parse(text);
      if (!Array.isArray(raw)) {
        if (raw && typeof raw === 'object') {
          if (Array.isArray(raw.products)) raw = raw.products;
          else if (Array.isArray(raw.items)) raw = raw.items;
          else if (Array.isArray(raw.manifest)) raw = raw.manifest;
          else if (Array.isArray(raw.data)) raw = raw.data;
          else raw = [raw];
        } else {
          return [];
        }
      }

      return raw.map((item: any, index: number) => {
        const supBotName = item.supplier_bot || item.supplier_bot_name || item.bot_name || '@KEX_DIGITAL_BOT';
        let supPrefix = item.supplier_prefix || item.prefix;
        if (!supPrefix) {
          const cleanBot = supBotName.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
          supPrefix = cleanBot.substring(0, 3) || 'SUP';
        }
        supPrefix = supPrefix.toUpperCase();

        const defaultCode = `${supPrefix}${String(index + 7).padStart(3, '0')}`;
        const code = item.id || item.code || item.product_code || defaultCode;
        const title = item.title || item.name || item.product_name || `Bulk Product ${index + 1}`;
        const cost = typeof item.cost_price_usd === 'number' ? item.cost_price_usd : (typeof item.wholesale_price === 'number' ? item.wholesale_price : (typeof item.cost === 'number' ? item.cost : 10.0));
        const retail = typeof item.retail_price_usd === 'number' ? item.retail_price_usd : (typeof item.retail_price === 'number' ? item.retail_price : parseFloat((cost * 1.5).toFixed(2)));
        const stock = typeof item.stock === 'number' ? item.stock : (typeof item.qty === 'number' ? item.qty : 50);

        const isValid = retail > cost && cost > 0;

        return {
          tempId: `bulk_temp_${index}_${Date.now()}`,
          productCode: code,
          supplierId: item.supplier_id || `sup_${supPrefix.toLowerCase()}`,
          supplierName: item.supplier_name || item.supplier || `${supPrefix} Provider`,
          supplierBotName: supBotName,
          supplierBotPrefix: supPrefix,
          supplierAdminHandle: item.admin_handle || item.supplier_admin || `@${supPrefix.toLowerCase()}_admin`,
          name: title,
          description: item.description || item.details || 'Standard digital product license key manifest upload',
          costPriceUsd: cost,
          retailPriceUsd: retail,
          category: item.category || 'Digital Keys & Accounts',
          mediaUrl: item.media_url || item.image || 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=500&auto=format&fit=crop&q=60',
          stock: stock,
          reliabilityRating: item.reliability_rating || 98,
          validationStatus: isValid ? 'READY' : 'WARNING_LOW_MARGIN',
          validationMsg: isValid ? 'Valid & Ready for Curation' : 'Warning: Retail price lower than cost',
          selected: true,
        };
      });
    } catch (err) {
      return [];
    }
  };

  const handleParseJson = (textToParse?: string) => {
    const input = textToParse !== undefined ? textToParse : rawJsonInput;
    const items = parseBulkJsonManifest(input);
    setBulkParsedItems(items);
  };

  const handleApplyBatchMarkup = (percent: number) => {
    setBulkParsedItems((prev) =>
      prev.map((item) => {
        const newRetail = parseFloat((item.costPriceUsd * (1 + percent / 100)).toFixed(2));
        return {
          ...item,
          retailPriceUsd: newRetail,
          validationStatus: newRetail > item.costPriceUsd ? 'READY' : 'WARNING_LOW_MARGIN',
          validationMsg: newRetail > item.costPriceUsd ? 'Valid & Ready for Curation' : 'Warning: Retail price lower than cost',
        };
      })
    );
  };

  const handleToggleSelectAllBulk = (select: boolean) => {
    setBulkParsedItems((prev) => prev.map((item) => ({ ...item, selected: select })));
  };

  const handleExecuteBulkImport = () => {
    const selectedItems = bulkParsedItems.filter((item) => item.selected);
    if (selectedItems.length === 0) {
      alert('Please select at least one mapped product to import.');
      return;
    }

    let importedCount = 0;
    const uniqueSuppliers = new Set<string>();

    selectedItems.forEach((item) => {
      uniqueSuppliers.add(item.supplierBotName);
      const curatedItem: CuratedProduct = {
        id: item.productCode,
        supplierId: item.supplierId,
        supplierBotName: item.supplierBotName,
        supplierAdminHandle: item.supplierAdminHandle,
        name: item.name,
        description: item.description,
        costPriceUsd: item.costPriceUsd,
        retailPriceUsd: item.retailPriceUsd,
        category: item.category,
        mediaUrl: item.mediaUrl,
        stock: item.stock,
        reliabilityRating: item.reliabilityRating,
        deliveryType: 'MANUAL_VIA_BOT',
        isPublishedToSellingBot: true,
        createdAt: new Date().toISOString().split('T')[0],
      };

      onSaveCuratedProduct(curatedItem);
      importedCount++;
    });

    setBulkImportSuccessMsg(
      `Successfully processed and imported ${importedCount} multi-supplier products across ${uniqueSuppliers.size} supplier bot(s) directly into the standard Curated Catalog!`
    );
    setTimeout(() => setBulkImportSuccessMsg(null), 6000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        setRawJsonInput(text);
        const items = parseBulkJsonManifest(text);
        setBulkParsedItems(items);
      }
    };
    reader.readAsText(file);
  };

  // Initial auto-parse on mount
  React.useEffect(() => {
    if (bulkParsedItems.length === 0 && rawJsonInput) {
      const initial = parseBulkJsonManifest(rawJsonInput);
      setBulkParsedItems(initial);
    }
  }, []);

  const bulkSummaryStats = useMemo(() => {
    const selectedItems = bulkParsedItems.filter((i) => i.selected);
    const totalCount = bulkParsedItems.length;
    const selectedCount = selectedItems.length;
    const uniqueSuppliers = new Set(selectedItems.map((i) => i.supplierBotName)).size;
    const totalStock = selectedItems.reduce((acc, curr) => acc + curr.stock, 0);
    const totalCostValue = selectedItems.reduce((acc, curr) => acc + curr.costPriceUsd * curr.stock, 0);
    const totalRetailValue = selectedItems.reduce((acc, curr) => acc + curr.retailPriceUsd * curr.stock, 0);
    const totalProfitUsd = totalRetailValue - totalCostValue;
    const avgMarginPercent =
      totalCostValue > 0 ? ((totalProfitUsd / totalCostValue) * 100).toFixed(1) : '0.0';

    return {
      totalCount,
      selectedCount,
      uniqueSuppliers,
      totalStock,
      totalCostValue: totalCostValue.toFixed(2),
      totalRetailValue: totalRetailValue.toFixed(2),
      totalProfitUsd: totalProfitUsd.toFixed(2),
      avgMarginPercent,
    };
  }, [bulkParsedItems]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-[#141414] border-2 border-[#141414] text-[#E4E3E0] p-4 sm:p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Network className="w-6 h-6 text-emerald-400" />
            <h2 className="text-xl font-bold font-mono uppercase text-white tracking-wide">
              Multi-Supplier API Integration Hub
            </h2>
            <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-mono px-2 py-0.5 font-bold uppercase">
              {suppliers.length} SUPPLIER APIS
            </span>
          </div>
          <p className="text-xs font-mono text-[#A3A3A3]">
            Auto-generate Product Codes (<strong className="text-white">[BotPrefix]+Serial</strong>), selectively curate reliable items, and fulfill manual delivery queue.
          </p>
        </div>

        {/* Sub Navigation */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSubTab('trends')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer flex items-center space-x-1.5 ${
              activeSubTab === 'trends' ? 'bg-emerald-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>1. Delivery Trends &amp; Rates ({trendDays}d)</span>
          </button>
          <button
            onClick={() => setActiveSubTab('configs')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeSubTab === 'configs' ? 'bg-emerald-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            2. API Configs ({suppliers.length})
          </button>
          <button
            onClick={() => setActiveSubTab('curation')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeSubTab === 'curation' ? 'bg-amber-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            3. Selective Curation ({filteredCuratedProducts.length})
          </button>
          <button
            onClick={() => setActiveSubTab('queue')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer ${
              activeSubTab === 'queue' ? 'bg-cyan-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            4. Manual Delivery Queue ({filteredOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH').length})
          </button>
          <button
            onClick={() => setActiveSubTab('bulk_dispatch')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer flex items-center space-x-1.5 ${
              activeSubTab === 'bulk_dispatch' ? 'bg-amber-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            <Zap className="w-3.5 h-3.5 text-amber-900 fill-amber-900" />
            <span>5. Bulk Dispatch Mode</span>
          </button>
          <button
            onClick={() => setActiveSubTab('bulk')}
            className={`px-3 py-2 font-mono text-xs font-bold uppercase border border-[#383838] cursor-pointer flex items-center space-x-1.5 ${
              activeSubTab === 'bulk' ? 'bg-purple-400 text-[#141414]' : 'bg-[#262626] text-white hover:bg-[#383838]'
            }`}
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>6. Bulk Manifest Processing</span>
          </button>
        </div>
      </div>

      {/* GLOBAL SEARCH AND MULTI-PARAM FILTER BAR */}
      <div className="bg-[#1C1C1C] text-white border-2 border-[#262626] p-4 sm:p-5 space-y-4 shadow-lg font-mono">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2D2D2D] pb-3">
          <div className="flex items-center space-x-2">
            <SlidersHorizontal className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">
              GLOBAL SEARCH &amp; MULTI-PARAM FILTER BAR
            </h3>
            {isAnyFilterActive && (
              <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 text-[10px] px-2 py-0.5 font-bold uppercase animate-pulse">
                Active Filter Applied
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {isAnyFilterActive && (
              <button
                onClick={handleResetGlobalFilters}
                className="flex items-center space-x-1.5 bg-rose-950/80 hover:bg-rose-900 text-rose-200 border border-rose-600/60 px-3 py-1 text-xs cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}
            <span className="text-xs text-[#A3A3A3]">
              Matching: <strong className="text-amber-400">{filteredCuratedProducts.length}</strong> Products | <strong className="text-cyan-400">{filteredOrders.length}</strong> Orders
            </span>
          </div>
        </div>

        {/* Filter Input Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
          {/* Search Query Input (4 cols) */}
          <div className="lg:col-span-4 space-y-1">
            <label className="block text-[11px] font-bold uppercase text-gray-300 flex items-center justify-between">
              <span>Search Query / Keyword</span>
              <span className="text-[10px] text-gray-500">Code / Name / Customer</span>
            </label>
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 pointer-events-none" />
              <input
                type="text"
                placeholder="Search code (KEX001), product title, customer @user, order ID..."
                value={globalSearchQuery}
                onChange={(e) => setGlobalSearchQuery(e.target.value)}
                className="w-full bg-[#121212] text-white border border-[#383838] pl-9 pr-8 py-2 text-xs font-mono focus:outline-none focus:border-amber-400"
              />
              {globalSearchQuery && (
                <button
                  onClick={() => setGlobalSearchQuery('')}
                  className="absolute right-2 text-gray-400 hover:text-white p-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Product Code Prefix Dropdown (2 cols) */}
          <div className="lg:col-span-2 space-y-1">
            <label className="block text-[11px] font-bold uppercase text-gray-300 flex items-center space-x-1">
              <Tag className="w-3 h-3 text-amber-400" />
              <span>Code Prefix</span>
            </label>
            <select
              value={globalPrefixFilter}
              onChange={(e) => setGlobalPrefixFilter(e.target.value)}
              className="w-full bg-[#121212] text-white border border-[#383838] px-2.5 py-2 text-xs font-mono focus:outline-none focus:border-amber-400"
            >
              {availablePrefixes.map((prefix) => (
                <option key={prefix} value={prefix}>
                  {prefix === 'ALL' ? 'ALL Prefixes' : `Prefix [${prefix}]`}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter Dropdown (3 cols) */}
          <div className="lg:col-span-3 space-y-1">
            <label className="block text-[11px] font-bold uppercase text-gray-300 flex items-center space-x-1">
              <Filter className="w-3 h-3 text-cyan-400" />
              <span>Status Filter</span>
            </label>
            <select
              value={globalStatusFilter}
              onChange={(e) => setGlobalStatusFilter(e.target.value)}
              className="w-full bg-[#121212] text-white border border-[#383838] px-2.5 py-2 text-xs font-mono focus:outline-none focus:border-amber-400"
            >
              <option value="ALL">All Statuses (Products &amp; Orders)</option>
              <optgroup label="Order Delivery Status">
                <option value="WAITING_DISPATCH">Orders: Pending Dispatch (WAITING)</option>
                <option value="DELIVERED">Orders: Delivered &amp; Fulfilled</option>
                <option value="CANCELLED">Orders: Cancelled</option>
              </optgroup>
              <optgroup label="Order Payment Status">
                <option value="PAID">Orders: Paid</option>
                <option value="PENDING">Orders: Pending Payment</option>
              </optgroup>
              <optgroup label="Catalog Product Inventory">
                <option value="IN_STOCK">Products: In Stock (&gt;10 units)</option>
                <option value="LOW_STOCK">Products: Low Stock (&le;10 units)</option>
                <option value="PUBLISHED">Products: Published to Bot</option>
              </optgroup>
            </select>
          </div>

          {/* Date Range Start & End (3 cols) */}
          <div className="lg:col-span-3 space-y-1">
            <label className="block text-[11px] font-bold uppercase text-gray-300 flex items-center justify-between">
              <span className="flex items-center space-x-1">
                <Calendar className="w-3 h-3 text-emerald-400" />
                <span>Date Range</span>
              </span>
              <div className="flex items-center space-x-1 text-[9px]">
                <button
                  type="button"
                  onClick={() => handleApplyPresetRange('today')}
                  className="text-amber-300 hover:underline cursor-pointer"
                >
                  Today
                </button>
                <span className="text-gray-600">|</span>
                <button
                  type="button"
                  onClick={() => handleApplyPresetRange('7d')}
                  className="text-amber-300 hover:underline cursor-pointer"
                >
                  7D
                </button>
                <span className="text-gray-600">|</span>
                <button
                  type="button"
                  onClick={() => handleApplyPresetRange('30d')}
                  className="text-amber-300 hover:underline cursor-pointer"
                >
                  30D
                </button>
                <span className="text-gray-600">|</span>
                <button
                  type="button"
                  onClick={() => handleApplyPresetRange('all')}
                  className="text-gray-400 hover:underline cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </label>
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="date"
                value={globalStartDate}
                onChange={(e) => setGlobalStartDate(e.target.value)}
                className="w-full bg-[#121212] text-white border border-[#383838] px-2 py-1.5 text-[11px] font-mono focus:outline-none focus:border-amber-400"
              />
              <input
                type="date"
                value={globalEndDate}
                onChange={(e) => setGlobalEndDate(e.target.value)}
                className="w-full bg-[#121212] text-white border border-[#383838] px-2 py-1.5 text-[11px] font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        {/* Active Filter Chips & Quick Result Switcher */}
        {isAnyFilterActive && (
          <div className="bg-[#121212] p-3 border border-[#333] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
              <span className="text-gray-400 mr-1">Active Criteria:</span>
              {globalSearchQuery && (
                <span className="bg-amber-400/20 text-amber-300 border border-amber-400/40 px-2 py-0.5 flex items-center space-x-1">
                  <span>Query: "{globalSearchQuery}"</span>
                  <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setGlobalSearchQuery('')} />
                </span>
              )}
              {globalPrefixFilter !== 'ALL' && (
                <span className="bg-cyan-400/20 text-cyan-300 border border-cyan-400/40 px-2 py-0.5 flex items-center space-x-1">
                  <span>Prefix: [{globalPrefixFilter}]</span>
                  <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setGlobalPrefixFilter('ALL')} />
                </span>
              )}
              {globalStatusFilter !== 'ALL' && (
                <span className="bg-purple-400/20 text-purple-300 border border-purple-400/40 px-2 py-0.5 flex items-center space-x-1">
                  <span>Status: {globalStatusFilter}</span>
                  <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => setGlobalStatusFilter('ALL')} />
                </span>
              )}
              {(globalStartDate || globalEndDate) && (
                <span className="bg-emerald-400/20 text-emerald-300 border border-emerald-400/40 px-2 py-0.5 flex items-center space-x-1">
                  <span>Date: {globalStartDate || 'Beginning'} to {globalEndDate || 'Present'}</span>
                  <X className="w-3 h-3 cursor-pointer hover:text-white" onClick={() => { setGlobalStartDate(''); setGlobalEndDate(''); }} />
                </span>
              )}
            </div>

            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => setActiveSubTab('curation')}
                className={`px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                  activeSubTab === 'curation'
                    ? 'bg-amber-400 text-black border-amber-400'
                    : 'bg-[#222] text-amber-300 border-amber-400/50 hover:bg-[#333]'
                }`}
              >
                View Products ({filteredCuratedProducts.length})
              </button>
              <button
                onClick={() => setActiveSubTab('queue')}
                className={`px-2.5 py-1 text-[11px] font-bold border transition-colors cursor-pointer ${
                  activeSubTab === 'queue'
                    ? 'bg-cyan-400 text-black border-cyan-400'
                    : 'bg-[#222] text-cyan-300 border-cyan-400/50 hover:bg-[#333]'
                }`}
              >
                View Orders ({filteredOrders.length})
              </button>
            </div>
          </div>
        )}
      </div>

      {testSyncResult && (
        <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-3 font-mono text-xs font-bold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          <span>{testSyncResult}</span>
        </div>
      )}

      {/* SUB TAB 1: SUPPLIER API CONFIGS */}
      {activeSubTab === 'configs' && (
        <div className="space-y-6">
          {/* Add Supplier Form */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4">
            <h3 className="text-sm font-bold font-mono uppercase text-[#141414] border-b border-[#141414] pb-2 flex items-center space-x-2">
              <Plus className="w-4 h-4 text-emerald-600" />
              <span>Connect New Supplier API Platform</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Supplier Platform Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. KEX Digital Direct"
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Supplier Bot Name (Generates Prefix)
                </label>
                <input
                  type="text"
                  placeholder="e.g. @KEX_DIGITAL_BOT"
                  value={supplierBotName}
                  onChange={(e) => setSupplierBotName(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
                <span className="text-[10px] font-mono text-[#666666]">
                  Prefix rule: First 3 alphabets (e.g. <strong>KEX</strong>)
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Supplier Admin Handle
                </label>
                <input
                  type="text"
                  placeholder="e.g. @kex_master_admin"
                  value={adminHandle}
                  onChange={(e) => setAdminHandle(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  API Catalog Endpoint URL
                </label>
                <input
                  type="text"
                  placeholder="https://api.supplier.com/v1/products"
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                  Authentication Type
                </label>
                <select
                  value={authType}
                  onChange={(e) => setAuthType(e.target.value as any)}
                  className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                >
                  <option value="bearer">Bearer Token</option>
                  <option value="api_key">API Key Header</option>
                  <option value="none">Public / None</option>
                </select>
              </div>

              {authType !== 'none' && (
                <div className="sm:col-span-3">
                  <label className="block text-[11px] font-mono font-bold uppercase text-[#141414] mb-1">
                    API Secret / Token Key
                  </label>
                  <input
                    type="password"
                    placeholder="kex_live_secret_key_..."
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    className="w-full bg-[#F4F3F0] border border-[#141414] p-2 text-xs font-mono"
                  />
                </div>
              )}
            </div>

            {/* Custom JSON Mapping */}
            <div className="pt-3 border-t border-dashed border-[#141414] space-y-2">
              <span className="block text-xs font-mono font-bold uppercase text-[#141414]">
                Custom JSON Field Mapping Rules
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[10px] font-mono text-[#666666]">Items Path</label>
                  <input
                    type="text"
                    value={itemsPath}
                    onChange={(e) => setItemsPath(e.target.value)}
                    className="w-full bg-[#F4F3F0] border border-[#141414] p-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[#666666]">ID Path</label>
                  <input
                    type="text"
                    value={idPath}
                    onChange={(e) => setIdPath(e.target.value)}
                    className="w-full bg-[#F4F3F0] border border-[#141414] p-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[#666666]">Title Path</label>
                  <input
                    type="text"
                    value={titlePath}
                    onChange={(e) => setTitlePath(e.target.value)}
                    className="w-full bg-[#F4F3F0] border border-[#141414] p-1.5 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono text-[#666666]">Cost Price Path</label>
                  <input
                    type="text"
                    value={pricePath}
                    onChange={(e) => setPricePath(e.target.value)}
                    className="w-full bg-[#F4F3F0] border border-[#141414] p-1.5 text-xs font-mono"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleSaveSupplier}
              className="flex items-center space-x-2 bg-emerald-500 hover:bg-emerald-400 text-[#141414] font-mono text-xs font-bold uppercase px-4 py-2.5 border border-[#141414] cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Supplier API Integration</span>
            </button>
          </div>

          {/* Supplier Cards List */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suppliers.map((sup) => (
              <div key={sup.id} className="bg-white border-2 border-[#141414] p-5 space-y-3 font-mono">
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <h4 className="font-bold text-sm text-[#141414]">{sup.supplierName}</h4>
                  <span className="bg-[#141414] text-white text-[10px] font-bold px-2 py-0.5 uppercase">
                    PREFIX: {sup.supplierBotPrefix}
                  </span>
                </div>

                <div className="text-xs space-y-1 text-[#141414] bg-[#F4F3F0] p-3 border border-[#141414]">
                  <div>Bot Name: <strong className="text-cyan-800">{sup.supplierBotName}</strong></div>
                  <div>Admin Handle: <strong className="text-emerald-800">{sup.adminHandle}</strong></div>
                  <div>Reliability Score: <strong className="text-amber-700">{sup.reliabilityScore}%</strong></div>
                  <div>Last Sync: <span className="text-[#666666]">{sup.lastSync}</span></div>
                </div>

                <button
                  onClick={() => handleRunTestFetch(sup.id)}
                  disabled={isTestingSync}
                  className="w-full bg-[#141414] hover:bg-[#262626] text-white text-xs font-bold uppercase py-2 border border-[#141414] cursor-pointer flex items-center justify-center space-x-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isTestingSync ? 'animate-spin' : ''}`} />
                  <span>Test API &amp; Fetch /Get/Product</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB TAB 2: SELECTIVE ITEM CURATION */}
      {activeSubTab === 'curation' && (
        <div className="space-y-6">
          {/* Curating Modal Banner if selected */}
          {curatingRaw && (
            <div className="bg-amber-100 border-2 border-amber-600 p-5 space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-amber-400 pb-2">
                <h3 className="font-bold text-sm text-amber-950 uppercase flex items-center space-x-2">
                  <Star className="w-4 h-4 text-amber-700 fill-amber-700" />
                  <span>
                    Curating Supplier Item: {curatingRaw.suggestedCode} ({curatingRaw.supplierBotPrefix})
                  </span>
                </h3>
                <button
                  onClick={() => setCuratingRaw(null)}
                  className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <span className="block text-[#666666] font-bold">Auto Product Code</span>
                  <input
                    type="text"
                    disabled
                    value={curatingRaw.suggestedCode}
                    className="w-full bg-[#E4E3E0] border border-[#141414] p-2 font-bold text-[#141414]"
                  />
                </div>
                <div>
                  <span className="block text-[#666666] font-bold">Wholesale Cost Price</span>
                  <input
                    type="text"
                    disabled
                    value={`$${curatingRaw.costPriceUsd} USD`}
                    className="w-full bg-[#E4E3E0] border border-[#141414] p-2 font-bold text-[#141414]"
                  />
                </div>
                <div>
                  <span className="block text-[#666666] font-bold">Retail Sale Price (USD)</span>
                  <input
                    type="number"
                    step="0.1"
                    value={retailPriceInput}
                    onChange={(e) => setRetailPriceInput(parseFloat(e.target.value) || 0)}
                    className="w-full bg-white border border-[#141414] p-2 font-bold text-[#141414]"
                  />
                </div>
              </div>

              <button
                onClick={handleCurateProduct}
                className="bg-[#141414] text-white hover:bg-[#262626] font-mono text-xs font-bold uppercase px-4 py-2 border border-[#141414] cursor-pointer"
              >
                Publish {curatingRaw.suggestedCode} to Selling Bot Catalog
              </button>
            </div>
          )}

          {/* Raw Supplier Products Table */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
            <h3 className="text-sm font-bold uppercase text-[#141414] border-b border-[#141414] pb-2">
              Selectively Curate Items from Supplier API Feeds
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-[#141414]">
                <thead>
                  <tr className="bg-[#141414] text-white text-xs uppercase">
                    <th className="p-2.5 border border-[#262626]">Code</th>
                    <th className="p-2.5 border border-[#262626]">Supplier Bot</th>
                    <th className="p-2.5 border border-[#262626]">Product Title</th>
                    <th className="p-2.5 border border-[#262626]">Wholesale</th>
                    <th className="p-2.5 border border-[#262626]">Stock</th>
                    <th className="p-2.5 border border-[#262626]">Action</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {filteredRawProducts.length > 0 ? (
                    filteredRawProducts.map((raw) => (
                      <tr key={raw.rawId} className="border-b border-[#141414] hover:bg-[#F4F3F0]">
                        <td className="p-2.5 font-bold text-amber-700">{raw.suggestedCode}</td>
                        <td className="p-2.5 text-[#666666]">{raw.supplierName} ({raw.supplierBotPrefix})</td>
                        <td className="p-2.5 font-bold text-[#141414]">{raw.title}</td>
                        <td className="p-2.5 text-emerald-800 font-bold">${raw.costPriceUsd.toFixed(2)}</td>
                        <td className="p-2.5">{raw.supplierStock} units</td>
                        <td className="p-2.5">
                          <button
                            onClick={() => {
                              setCuratingRaw(raw);
                              setRetailPriceInput(raw.costPriceUsd * 1.5);
                            }}
                            className="bg-amber-400 hover:bg-amber-300 text-[#141414] font-bold uppercase text-[10px] px-2.5 py-1 border border-[#141414] cursor-pointer"
                          >
                            Curate &amp; Set Price
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="p-4 text-center text-[#666666] italic">
                        No raw supplier items match the current search or prefix filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Curated Store Catalog */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
            <h3 className="text-sm font-bold uppercase text-[#141414] border-b border-[#141414] pb-2 flex items-center justify-between">
              <span>Active Published Products in Main Store Catalog ({filteredCuratedProducts.length}{isAnyFilterActive ? ` of ${curatedProducts.length}` : ''})</span>
              {isAnyFilterActive && (
                <span className="text-[10px] text-amber-700 bg-amber-100 border border-amber-400 px-2 py-0.5">
                  Filtered View
                </span>
              )}
            </h3>

            {filteredCuratedProducts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredCuratedProducts.map((p) => (
                  <div key={p.id} className="bg-[#F4F3F0] border border-[#141414] p-4 flex gap-4">
                    <img src={p.mediaUrl} alt={p.name} className="w-20 h-20 object-cover border border-[#141414]" />
                    <div className="space-y-1 text-xs font-mono flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-amber-700 bg-amber-100 px-1.5 border border-amber-400">
                          Code: {p.id}
                        </span>
                        <span className="text-[10px] text-emerald-800 font-bold">
                          {p.deliveryType}
                        </span>
                      </div>
                      <h4 className="font-bold text-[#141414] leading-tight">{p.name}</h4>
                      <div className="text-[11px] text-[#666666]">
                        Wholesale: ${p.costPriceUsd} | Retail Price:{' '}
                        <strong className="text-emerald-700">${p.retailPriceUsd} USD</strong>
                      </div>
                      <div className="text-[10px] text-[#666666]">
                        Supplier: {p.supplierBotName} | Reliability: {p.reliabilityRating}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-[#F4F3F0] border border-[#141414] p-6 text-center text-xs text-[#666666]">
                <p className="font-bold text-[#141414] mb-1">No Curated Products Found</p>
                <p>No products match your active search query, code prefix, status, or date range filter.</p>
                <button
                  onClick={handleResetGlobalFilters}
                  className="mt-3 bg-[#141414] text-white hover:bg-[#262626] font-bold text-[10px] uppercase px-3 py-1 cursor-pointer"
                >
                  Clear Global Filters
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB TAB 3: MANUAL DELIVERY QUEUE & INVOICES */}
      {activeSubTab === 'queue' && (
        <div className="bg-white border-2 border-[#141414] p-6 space-y-5 font-mono">
          <div className="border-b border-[#141414] pb-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold uppercase text-[#141414] flex items-center space-x-2">
                <Clock className="w-4 h-4 text-cyan-600" />
                <span>Manual Delivery Queue ({filteredOrders.length}{isAnyFilterActive ? ` of ${manualDeliveryOrders.length}` : ''})</span>
              </h3>
              <p className="text-xs text-[#666666]">
                Orders placed via bot receive an instant Invoice &amp; Waiting Queue Notification. Admin dispatches key code manually.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setActiveSubTab('bulk_dispatch')}
                className="bg-amber-400 hover:bg-amber-300 text-[#141414] font-bold text-xs uppercase px-3 py-1.5 border border-[#141414] cursor-pointer flex items-center space-x-1.5 shadow-sm"
              >
                <Zap className="w-4 h-4 text-[#141414] fill-[#141414]" />
                <span>⚡ Switch to Bulk Dispatch Mode</span>
              </button>
              <div className="flex items-center space-x-2 bg-emerald-50 border border-emerald-500 px-3 py-1.5 text-xs text-emerald-950 font-bold">
                <Zap className="w-4 h-4 text-emerald-600 animate-pulse" />
                <span>ETA Utility: Active</span>
              </div>
            </div>
          </div>

          {/* Delivery Estimation Queue Summary Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#F4F3F0] p-3 border border-[#141414] text-xs">
            <div className="flex items-center space-x-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <div>
                <span className="text-[10px] text-[#666666] uppercase font-bold block">Active Queue Waiting</span>
                <span className="font-bold text-[#141414]">
                  {manualDeliveryOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH').length} Orders Pending
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Activity className="w-4 h-4 text-cyan-600" />
              <div>
                <span className="text-[10px] text-[#666666] uppercase font-bold block">Avg Supplier Fulfillment ETA</span>
                <span className="font-bold text-cyan-800">
                  {summaryStats.avgDispatchMinutes} Minutes (Historical 30D SLA)
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Target className="w-4 h-4 text-emerald-600" />
              <div>
                <span className="text-[10px] text-[#666666] uppercase font-bold block">Overall Supplier SLA Confidence</span>
                <span className="font-bold text-emerald-800">
                  {summaryStats.overallSuccessRate}% Verified Reliability
                </span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse border border-[#141414]">
              <thead>
                <tr className="bg-[#141414] text-white text-xs uppercase">
                  <th className="p-2.5 border border-[#262626]">Order ID</th>
                  <th className="p-2.5 border border-[#262626]">Product Code</th>
                  <th className="p-2.5 border border-[#262626]">Customer Telegram</th>
                  <th className="p-2.5 border border-[#262626]">Amount</th>
                  <th className="p-2.5 border border-[#262626]">Status</th>
                  <th className="p-2.5 border border-[#262626]">Estimated Delivery (ETA) &amp; SLA</th>
                  <th className="p-2.5 border border-[#262626]">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="text-xs">
                {filteredOrders.length > 0 ? (
                  filteredOrders.map((ord) => {
                    const est = getOrderDeliveryEstimate(ord);
                    return (
                      <tr key={ord.id} className="border-b border-[#141414] hover:bg-[#F4F3F0]">
                        <td className="p-2.5 font-bold text-[#141414]">{ord.id}</td>
                        <td className="p-2.5 font-bold text-amber-700">
                          {ord.productCode}
                          <span className="block text-[10px] text-[#666666] font-normal">{est.supplierBot}</span>
                        </td>
                        <td className="p-2.5 text-cyan-800 font-bold">{ord.customerTelegramUser}</td>
                        <td className="p-2.5 font-bold text-emerald-800">${ord.amountUsd.toFixed(2)}</td>
                        <td className="p-2.5">
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 border ${
                              ord.deliveryStatus === 'WAITING_DISPATCH'
                                ? 'bg-amber-100 text-amber-900 border-amber-500'
                                : 'bg-emerald-100 text-emerald-900 border-emerald-500'
                            }`}
                          >
                            {ord.deliveryStatus}
                          </span>
                        </td>
                        <td className="p-2.5">
                          {ord.deliveryStatus === 'WAITING_DISPATCH' ? (
                            <div className="space-y-1">
                              <span className={`text-[10px] font-bold px-2 py-0.5 border ${est.badgeColor} inline-block`}>
                                ETA: {est.etaText}
                              </span>
                              <div className="text-[10px] text-[#666666]">
                                Elapsed: <strong className="text-[#141414]">{est.elapsedMinutes}m</strong> | SLA:{' '}
                                <strong className="text-emerald-800">{est.supplierAvgMinutes}m ({est.slaConfidence}%)</strong>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[11px] text-emerald-800 font-bold flex items-center space-x-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Fulfilled in SLA Time</span>
                            </span>
                          )}
                        </td>
                        <td className="p-2.5">
                          {ord.deliveryStatus === 'WAITING_DISPATCH' ? (
                            <button
                              onClick={() => {
                                setDispatchingOrderId(ord.id);
                                setEtaNoticeCopied(false);
                              }}
                              className="bg-cyan-400 hover:bg-cyan-300 text-[#141414] font-bold text-[10px] uppercase px-3 py-1 border border-[#141414] cursor-pointer"
                            >
                              Manual Dispatch Item Key
                            </button>
                          ) : (
                            <span className="text-[11px] text-[#666666] font-bold flex items-center space-x-1">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Fulfilled</span>
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-[#666666]">
                      <p className="font-bold text-[#141414] mb-1">No Orders Match Active Filter</p>
                      <p className="text-xs">Try adjusting your search keyword, product code prefix, status, or date range.</p>
                      <button
                        onClick={handleResetGlobalFilters}
                        className="mt-3 bg-[#141414] text-white hover:bg-[#262626] font-bold text-[10px] uppercase px-3 py-1 cursor-pointer"
                      >
                        Reset All Filters
                      </button>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Enhanced Dispatch Action Modal inline with Delivery Time Estimation Calculator */}
          {dispatchingOrderId && (() => {
            const currentOrd = manualDeliveryOrders.find((o) => o.id === dispatchingOrderId);
            if (!currentOrd) return null;
            const est = getOrderDeliveryEstimate(currentOrd);

            const generatedEtaMsg = `🤖 Order #${currentOrd.id} Delivery Status Update: Your order for ${currentOrd.productCode} is currently in dispatch. Estimated delivery time is ${est.etaText} based on ${est.supplierBot}'s historical performance (${est.supplierAvgMinutes} min avg fulfillment, ${est.slaConfidence}% SLA reliability).`;

            return (
              <div className="bg-cyan-50 border-2 border-cyan-600 p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-cyan-200 pb-2">
                  <h4 className="text-xs font-bold uppercase text-cyan-950 flex items-center space-x-2">
                    <Key className="w-4 h-4 text-cyan-700" />
                    <span>Dispatch Item / Key Code for Order #{dispatchingOrderId}</span>
                  </h4>
                  <span className="bg-cyan-200 text-cyan-900 text-[10px] font-bold px-2 py-0.5 border border-cyan-400 uppercase">
                    Delivery Time Estimator Active
                  </span>
                </div>

                {/* Delivery Time Estimation Utility Inspection Panel */}
                <div className="bg-white border border-cyan-300 p-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#141414]">
                    <span className="flex items-center space-x-1 text-cyan-900">
                      <Clock className="w-3.5 h-3.5 text-cyan-600" />
                      <span>Delivery Time Estimation Utility Breakdown</span>
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 border ${est.badgeColor} font-bold`}>
                      {est.statusBadge}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] pt-1 border-t border-cyan-100">
                    <div>
                      <span className="text-[#666666] block">Supplier Bot</span>
                      <strong className="text-cyan-800">{est.supplierBot}</strong>
                    </div>
                    <div>
                      <span className="text-[#666666] block">30D Avg Dispatch</span>
                      <strong className="text-[#141414]">{est.supplierAvgMinutes} Mins</strong>
                    </div>
                    <div>
                      <span className="text-[#666666] block">SLA Reliability</span>
                      <strong className="text-emerald-800">{est.slaConfidence}%</strong>
                    </div>
                    <div>
                      <span className="text-[#666666] block">Queue Wait Time</span>
                      <strong className="text-amber-800">{est.elapsedMinutes} Mins Elapsed</strong>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[10px] text-[#666666]">
                      <span>Wait Time Progress ({est.progressPercent}% of historical SLA avg)</span>
                      <span className="font-bold text-[#141414]">{est.etaText}</span>
                    </div>
                    <div className="w-full bg-cyan-100 h-2 border border-cyan-400 overflow-hidden">
                      <div
                        className={`h-full ${est.isOverdue ? 'bg-rose-500' : 'bg-emerald-500'}`}
                        style={{ width: `${Math.min(100, est.progressPercent)}%` }}
                      />
                    </div>
                  </div>

                  {/* ETA Notice Generator for Customer */}
                  <div className="bg-slate-50 border border-slate-300 p-2 text-[11px] space-y-1.5 mt-2">
                    <div className="flex items-center justify-between text-[#666666]">
                      <span className="font-bold text-slate-800 flex items-center space-x-1">
                        <TrendingUp className="w-3 h-3 text-cyan-600" />
                        <span>Generated Customer ETA Notice</span>
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText(generatedEtaMsg);
                          setEtaNoticeCopied(true);
                          setTimeout(() => setEtaNoticeCopied(false), 2500);
                        }}
                        className="bg-white hover:bg-slate-100 text-[#141414] text-[10px] font-bold uppercase px-2 py-0.5 border border-slate-400 cursor-pointer flex items-center space-x-1"
                      >
                        {etaNoticeCopied ? (
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        ) : (
                          <Send className="w-3 h-3 text-cyan-600" />
                        )}
                        <span>{etaNoticeCopied ? 'Copied to Clipboard!' : 'Copy ETA Notice'}</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-[#333333] italic bg-white p-1.5 border border-slate-200">
                      "{generatedEtaMsg}"
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase text-[#141414] block">
                    Item Payload / License Key to Dispatch
                  </label>
                  <input
                    type="text"
                    placeholder="Enter item payload or license key e.g. KEX-88912-KEY-OFFICIAL"
                    value={dispatchKeyInput}
                    onChange={(e) => setDispatchKeyInput(e.target.value)}
                    className="w-full bg-white border border-[#141414] p-2 text-xs font-mono"
                  />
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => handleExecuteDispatch(dispatchingOrderId)}
                    className="bg-[#141414] text-white hover:bg-[#262626] font-mono text-xs font-bold uppercase px-4 py-1.5 border border-[#141414] cursor-pointer"
                  >
                    Send via Bot to Customer
                  </button>
                  <button
                    onClick={() => setDispatchingOrderId(null)}
                    className="bg-gray-200 text-[#141414] font-mono text-xs font-bold uppercase px-3 py-1.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* SUB TAB 1 (TRENDS): RECHARTS VISUAL DASHBOARD FOR 30-DAY MANUAL DELIVERY TRENDS & SUCCESS RATES */}
      {activeSubTab === 'trends' && (
        <div className="space-y-6">
          {/* Dashboard Control Toolbar */}
          <div className="bg-white border-2 border-[#141414] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono shadow-sm">
            <div className="flex items-center space-x-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h3 className="text-sm font-bold uppercase text-[#141414]">
                Manual Delivery Analytics &amp; Success Rates Dashboard
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center space-x-1 bg-[#F4F3F0] p-1 border border-[#141414] text-xs">
                <Calendar className="w-3.5 h-3.5 text-[#666666] ml-1" />
                <span className="text-[10px] uppercase font-bold text-[#666666] mr-1">Timeframe:</span>
                {[30, 14, 7].map((days) => (
                  <button
                    key={days}
                    onClick={() => setTrendDays(days as any)}
                    className={`px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                      trendDays === days
                        ? 'bg-[#141414] text-white'
                        : 'text-[#141414] hover:bg-[#E4E3E0]'
                    }`}
                  >
                    {days}D
                  </button>
                ))}
              </div>

              <div className="flex items-center space-x-1 bg-[#F4F3F0] p-1 border border-[#141414] text-xs">
                <Filter className="w-3.5 h-3.5 text-[#666666] ml-1" />
                <span className="text-[10px] uppercase font-bold text-[#666666] mr-1">View:</span>
                {(
                  [
                    { id: 'all', label: 'All Charts' },
                    { id: 'orders', label: 'Orders & Volume' },
                    { id: 'success', label: 'Success Rate %' },
                    { id: 'products', label: 'Product Code' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setChartFocusMode(f.id)}
                    className={`px-2 py-0.5 text-[11px] font-bold cursor-pointer ${
                      chartFocusMode === f.id
                        ? 'bg-emerald-500 text-[#141414]'
                        : 'text-[#141414] hover:bg-[#E4E3E0]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
            {/* KPI 1 */}
            <div className="bg-white border-2 border-[#141414] p-4 space-y-1 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span className="uppercase font-bold">Total Manual Orders</span>
                <TrendingUp className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-bold text-[#141414]">
                {summaryStats.totalOrders}{' '}
                <span className="text-xs font-normal text-emerald-700 font-sans">
                  (+18.4% vs prev {trendDays}d)
                </span>
              </div>
              <div className="text-[10px] text-[#666666]">
                Over last {trendDays} calendar days
              </div>
            </div>

            {/* KPI 2 */}
            <div className="bg-white border-2 border-[#141414] p-4 space-y-1 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span className="uppercase font-bold">Delivery Success Rate</span>
                <Target className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-bold text-emerald-700">
                {summaryStats.overallSuccessRate}%
              </div>
              <div className="text-[10px] text-[#666666] flex items-center justify-between">
                <span>{summaryStats.totalDelivered} Fulfilled</span>
                <span className="text-amber-800 font-bold">{summaryStats.totalWaiting} Pending</span>
              </div>
            </div>

            {/* KPI 3 */}
            <div className="bg-white border-2 border-[#141414] p-4 space-y-1 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span className="uppercase font-bold">Fulfilled Sales Volume</span>
                <DollarSign className="w-4 h-4 text-cyan-600" />
              </div>
              <div className="text-2xl font-bold text-[#141414]">
                ${summaryStats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-[#666666]">
                Avg ${(summaryStats.totalRevenue / (summaryStats.totalOrders || 1)).toFixed(2)} USD per order
              </div>
            </div>

            {/* KPI 4 */}
            <div className="bg-white border-2 border-[#141414] p-4 space-y-1 shadow-sm">
              <div className="flex items-center justify-between text-xs text-[#666666]">
                <span className="uppercase font-bold">Avg Dispatch Velocity</span>
                <Zap className="w-4 h-4 text-cyan-500" />
              </div>
              <div className="text-2xl font-bold text-cyan-800">
                {summaryStats.avgDispatchMinutes} mins
              </div>
              <div className="text-[10px] text-emerald-700 font-bold">
                ✓ Well within 15-min SLA threshold
              </div>
            </div>
          </div>

          {/* MAIN CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
            {/* Chart 1: Area Chart - Order Volume & Deliveries over 30 Days */}
            {(chartFocusMode === 'all' || chartFocusMode === 'orders') && (
              <div className={`bg-white border-2 border-[#141414] p-5 space-y-4 ${chartFocusMode === 'orders' ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <div className="flex items-center space-x-2">
                    <BarChart2 className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase text-[#141414]">
                      {trendDays}-Day Order Volume &amp; Fulfillment Trends
                    </h4>
                  </div>
                  <span className="text-[10px] bg-emerald-100 text-emerald-900 border border-emerald-400 px-2 py-0.5 font-bold">
                    RECHARTS_AREA_VISUALIZER
                  </span>
                </div>

                <div className="h-72 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorDelivered" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorWaiting" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.5} />
                          <stop offset="95%" stopColor="#F59E0B" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E3E0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141414',
                          borderColor: '#383838',
                          color: '#E4E3E0',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '10px' }} />
                      <Area
                        type="monotone"
                        dataKey="deliveredOrders"
                        name="Delivered Orders"
                        stroke="#10B981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorDelivered)"
                      />
                      <Area
                        type="monotone"
                        dataKey="waitingOrders"
                        name="Waiting Dispatch"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorWaiting)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Chart 2: Pie Donut Chart - Status Breakdown */}
            {(chartFocusMode === 'all' || chartFocusMode === 'orders') && (
              <div className="bg-white border-2 border-[#141414] p-5 space-y-4 flex flex-col justify-between">
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <div className="flex items-center space-x-2">
                    <PieChartIcon className="w-4 h-4 text-amber-500" />
                    <h4 className="text-xs font-bold uppercase text-[#141414]">
                      Order Status Breakdown
                    </h4>
                  </div>
                  <span className="text-[10px] bg-amber-100 text-amber-900 border border-amber-400 px-2 py-0.5 font-bold">
                    RATIO
                  </span>
                </div>

                <div className="h-56 w-full relative flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={80}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="#141414" strokeWidth={1} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141414',
                          borderColor: '#383838',
                          color: '#E4E3E0',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-xl font-bold text-[#141414]">{summaryStats.totalOrders}</span>
                    <span className="text-[9px] uppercase text-[#666666] font-bold">Total Orders</span>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[#141414] text-xs">
                  {pieChartData.map((item) => (
                    <div key={item.name} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-2.5 h-2.5 border border-[#141414]" style={{ backgroundColor: item.color }} />
                        <span className="text-[#141414]">{item.name}</span>
                      </div>
                      <span className="font-bold text-[#141414]">
                        {item.value} ({((item.value / (summaryStats.totalOrders || 1)) * 100).toFixed(1)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chart 3: Line Chart - Daily Success Rate % & Dispatch Velocity */}
            {(chartFocusMode === 'all' || chartFocusMode === 'success') && (
              <div className={`bg-white border-2 border-[#141414] p-5 space-y-4 ${chartFocusMode === 'success' ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <div className="flex items-center space-x-2">
                    <Activity className="w-4 h-4 text-cyan-600" />
                    <h4 className="text-xs font-bold uppercase text-[#141414]">
                      Daily Delivery Success Rate (%) &amp; Fulfill Speed (Mins)
                    </h4>
                  </div>
                  <span className="text-[10px] bg-cyan-100 text-cyan-900 border border-cyan-400 px-2 py-0.5 font-bold">
                    QUALITY_METRICS
                  </span>
                </div>

                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E3E0" />
                      <XAxis dataKey="label" tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                      <YAxis yAxisId="left" domain={[80, 100]} tick={{ fontSize: 10, fill: '#10B981', fontFamily: 'monospace' }} />
                      <YAxis yAxisId="right" orientation="right" domain={[0, 20]} tick={{ fontSize: 10, fill: '#06B6D4', fontFamily: 'monospace' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141414',
                          borderColor: '#383838',
                          color: '#E4E3E0',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', fontFamily: 'monospace', paddingTop: '10px' }} />
                      <Line
                        yAxisId="left"
                        type="monotone"
                        dataKey="successRate"
                        name="Success Rate (%)"
                        stroke="#10B981"
                        strokeWidth={2.5}
                        dot={{ r: 3, fill: '#10B981' }}
                      />
                      <Line
                        yAxisId="right"
                        type="monotone"
                        dataKey="avgFulfillMinutes"
                        name="Dispatch Speed (Mins)"
                        stroke="#06B6D4"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={{ r: 2.5, fill: '#06B6D4' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            {/* Chart 4: Bar Chart - Product Code Volumes */}
            {(chartFocusMode === 'all' || chartFocusMode === 'products') && (
              <div className={`bg-white border-2 border-[#141414] p-5 space-y-4 ${chartFocusMode === 'products' ? 'lg:col-span-3' : 'lg:col-span-1'}`}>
                <div className="flex items-center justify-between border-b border-[#141414] pb-2">
                  <div className="flex items-center space-x-2">
                    <Package className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-xs font-bold uppercase text-[#141414]">
                      Volume by Product Code
                    </h4>
                  </div>
                  <span className="text-[10px] bg-slate-100 text-slate-800 border border-slate-400 px-2 py-0.5 font-bold">
                    CODES
                  </span>
                </div>

                <div className="h-64 w-full pt-2">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={productCodePerformance} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E4E3E0" />
                      <XAxis dataKey="code" tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace', fontWeight: 'bold' }} />
                      <YAxis tick={{ fontSize: 10, fill: '#141414', fontFamily: 'monospace' }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#141414',
                          borderColor: '#383838',
                          color: '#E4E3E0',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                        }}
                      />
                      <Bar dataKey="orders" name="Order Volume" fill="#F59E0B" />
                      <Bar dataKey="delivered" name="Delivered" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </div>

          {/* Detailed Product Code Reliability & Delivery Performance Table */}
          <div className="bg-white border-2 border-[#141414] p-5 space-y-4 font-mono">
            <div className="flex items-center justify-between border-b border-[#141414] pb-2">
              <h3 className="text-sm font-bold uppercase text-[#141414] flex items-center space-x-2">
                <CheckSquare className="w-4 h-4 text-emerald-600" />
                <span>Product Code Reliability &amp; Dispatch Performance Summary</span>
              </h3>
              <span className="text-[10px] text-[#666666]">
                Filtered for last {trendDays} days
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse border border-[#141414]">
                <thead>
                  <tr className="bg-[#141414] text-white text-xs uppercase">
                    <th className="p-2.5 border border-[#262626]">Code</th>
                    <th className="p-2.5 border border-[#262626]">Product Title</th>
                    <th className="p-2.5 border border-[#262626]">Supplier Bot</th>
                    <th className="p-2.5 border border-[#262626]">Orders</th>
                    <th className="p-2.5 border border-[#262626]">Delivered</th>
                    <th className="p-2.5 border border-[#262626]">Total Sales</th>
                    <th className="p-2.5 border border-[#262626]">Success Rate</th>
                    <th className="p-2.5 border border-[#262626]">Avg Speed</th>
                  </tr>
                </thead>
                <tbody className="text-xs">
                  {productCodePerformance.map((p) => (
                    <tr key={p.code} className="border-b border-[#141414] hover:bg-[#F4F3F0]">
                      <td className="p-2.5 font-bold text-amber-700">{p.code}</td>
                      <td className="p-2.5 font-bold text-[#141414]">{p.title}</td>
                      <td className="p-2.5 text-cyan-800 font-bold">{p.supplierBot}</td>
                      <td className="p-2.5 font-bold">{p.orders}</td>
                      <td className="p-2.5 text-emerald-700 font-bold">{p.delivered}</td>
                      <td className="p-2.5 text-emerald-800 font-bold">${p.revenueUsd.toFixed(2)}</td>
                      <td className="p-2.5">
                        <span className="bg-emerald-100 text-emerald-900 border border-emerald-500 text-[10px] font-bold px-2 py-0.5">
                          {p.successRate}%
                        </span>
                      </td>
                      <td className="p-2.5 font-bold text-cyan-800">{p.avgFulfill}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 5: BULK DISPATCH MODE (SIMULTANEOUS MANUAL ORDER FULFILLMENT) */}
      {activeSubTab === 'bulk_dispatch' && (
        <div className="bg-white border-2 border-[#141414] p-5 space-y-6 font-mono">
          {/* Header Banner */}
          <div className="border-b border-[#141414] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <Send className="w-5 h-5 text-cyan-600" />
                <h3 className="text-sm font-bold uppercase text-[#141414]">
                  Bulk Dispatch &amp; Multi-Order Fulfillment Hub
                </h3>
                <span className="bg-cyan-100 text-cyan-900 border border-cyan-500 text-[10px] font-bold px-2 py-0.5 uppercase">
                  SIMULTANEOUS DISPATCH ENGINE
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-1">
                Select multiple pending manual delivery orders and process them simultaneously using a single shared key payload or multi-line key distribution.
              </p>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveSubTab('queue')}
                className="bg-[#F4F3F0] hover:bg-[#E4E3E0] text-[#141414] font-bold text-xs uppercase px-3 py-2 border border-[#141414] cursor-pointer flex items-center space-x-1"
              >
                <Clock className="w-3.5 h-3.5 text-cyan-700" />
                <span>View Single Order Queue</span>
              </button>
            </div>
          </div>

          {bulkDispatchResultMsg && (
            <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-4 text-xs font-bold flex items-center justify-between shadow-sm animate-fade-in">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <span>{bulkDispatchResultMsg}</span>
              </div>
              <span className="text-[10px] bg-emerald-800 text-white px-2 py-0.5 uppercase font-bold">
                BATCH_DISPATCH_SUCCESS
              </span>
            </div>
          )}

          {/* Metric Overview Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-cyan-50 p-3 border border-cyan-400 space-y-1">
              <div className="text-[10px] font-bold text-cyan-900 uppercase flex items-center justify-between">
                <span>Waiting Dispatch</span>
                <Clock className="w-3.5 h-3.5 text-cyan-700" />
              </div>
              <div className="text-xl font-bold text-cyan-950">
                {manualDeliveryOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH').length} Pending Orders
              </div>
              <div className="text-[10px] text-cyan-800 font-bold">Require Key Code</div>
            </div>

            <div className="bg-amber-50 p-3 border border-amber-400 space-y-1">
              <div className="text-[10px] font-bold text-amber-900 uppercase flex items-center justify-between">
                <span>Selected Orders</span>
                <CheckSquare className="w-3.5 h-3.5 text-amber-700" />
              </div>
              <div className="text-xl font-bold text-amber-950">
                {selectedBulkOrderIds.length} Selected
              </div>
              <div className="text-[10px] text-amber-800 font-bold">Ready for Batch Dispatch</div>
            </div>

            <div className="bg-emerald-50 p-3 border border-emerald-400 space-y-1">
              <div className="text-[10px] font-bold text-emerald-900 uppercase flex items-center justify-between">
                <span>Selected Order Value</span>
                <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
              </div>
              <div className="text-xl font-bold text-emerald-950">
                $
                {manualDeliveryOrders
                  .filter((o) => selectedBulkOrderIds.includes(o.id))
                  .reduce((sum, o) => sum + o.amountUsd, 0)
                  .toFixed(2)}
              </div>
              <div className="text-[10px] text-emerald-800 font-bold">Retail Value</div>
            </div>

            <div className="bg-purple-50 p-3 border border-purple-400 space-y-1">
              <div className="text-[10px] font-bold text-purple-900 uppercase flex items-center justify-between">
                <span>Key Payload Status</span>
                <Key className="w-3.5 h-3.5 text-purple-700" />
              </div>
              <div className="text-xl font-bold text-purple-950">
                {bulkKeyPayload.trim() ? 'Payload Set' : 'Awaiting Input'}
              </div>
              <div className="text-[10px] text-purple-800 font-bold">
                {bulkDispatchDistribution === 'SINGLE_PAYLOAD' ? 'Single Shared Payload' : 'Sequential Keys'}
              </div>
            </div>
          </div>

          {/* Control Section: Selection Filter Presets + Key Payload Entry */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Key Payload Input Form & Distribution Settings */}
            <div className="lg:col-span-5 space-y-4 bg-[#F4F3F0] p-4 border border-[#141414]">
              <div className="flex items-center justify-between border-b border-gray-300 pb-2">
                <span className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-1.5">
                  <Key className="w-4 h-4 text-amber-600" />
                  <span>1. Configure Key Payload</span>
                </span>
                <span className="text-[10px] bg-[#141414] text-white px-2 py-0.5 font-bold uppercase">
                  STEP 1 OF 2
                </span>
              </div>

              {/* Payload Distribution Mode Selection */}
              <div className="space-y-2">
                <label className="block text-[11px] font-bold uppercase text-[#141414]">
                  Key Distribution Strategy
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setBulkDispatchDistribution('SINGLE_PAYLOAD')}
                    className={`p-2 border text-left font-bold cursor-pointer transition-colors ${
                      bulkDispatchDistribution === 'SINGLE_PAYLOAD'
                        ? 'bg-amber-400 border-[#141414] text-[#141414]'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <Send className="w-3.5 h-3.5" />
                      <span>Single Shared Payload</span>
                    </div>
                    <span className="text-[10px] font-normal block text-gray-600 mt-0.5">
                      Same key sent to all selected orders
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setBulkDispatchDistribution('MULTI_LINE_KEYS')}
                    className={`p-2 border text-left font-bold cursor-pointer transition-colors ${
                      bulkDispatchDistribution === 'MULTI_LINE_KEYS'
                        ? 'bg-amber-400 border-[#141414] text-[#141414]'
                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center space-x-1">
                      <Layers className="w-3.5 h-3.5" />
                      <span>Sequential Keys (1 per line)</span>
                    </div>
                    <span className="text-[10px] font-normal block text-gray-600 mt-0.5">
                      Assigns line 1 to order 1, line 2 to order 2...
                    </span>
                  </button>
                </div>
              </div>

              {/* Key Payload Input Textarea */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11px] font-bold uppercase text-[#141414]">
                    {bulkDispatchDistribution === 'SINGLE_PAYLOAD'
                      ? 'Master Key Payload / Download Link'
                      : 'Multi-Line Keys (Paste 1 Key Per Line)'}
                  </label>
                  {bulkKeyPayload && (
                    <button
                      type="button"
                      onClick={() => setBulkKeyPayload('')}
                      className="text-[10px] text-rose-600 font-bold hover:underline uppercase cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <textarea
                  value={bulkKeyPayload}
                  onChange={(e) => setBulkKeyPayload(e.target.value)}
                  rows={5}
                  placeholder={
                    bulkDispatchDistribution === 'SINGLE_PAYLOAD'
                      ? 'Enter single license key or redemption instructions payload e.g. KEX-ULTIMATE-PASS-2026-GLOBAL'
                      : 'Paste multiple keys (one per line):\nKEY-KEX-1001-ALPHA\nKEY-KEX-1002-BETA\nKEY-KEX-1003-GAMMA'
                  }
                  className="w-full bg-white border border-[#141414] p-3 text-xs font-mono focus:ring-1 focus:ring-amber-500 outline-none leading-relaxed text-[#141414]"
                />
              </div>

              {/* Quick Key Presets */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[10px] font-bold uppercase text-[#666666] block">Quick Key Templates:</span>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const count = Math.max(1, selectedBulkOrderIds.length || 3);
                      const generated = Array.from(
                        { length: count },
                        (_, i) => `KEX-AUTO-KEY-${String(i + 1).padStart(3, '0')}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`
                      ).join('\n');
                      setBulkKeyPayload(generated);
                      setBulkDispatchDistribution('MULTI_LINE_KEYS');
                    }}
                    className="bg-cyan-100 hover:bg-cyan-200 text-cyan-950 text-[10px] font-bold uppercase px-2.5 py-1 border border-cyan-400 cursor-pointer flex items-center space-x-1"
                  >
                    <Zap className="w-3 h-3 text-cyan-600" />
                    <span>Generate Unique Test Keys ({selectedBulkOrderIds.length || 'Auto'})</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBulkKeyPayload('KEX-ULTIMATE-PASS-2026-GLOBAL-FULFILLMENT');
                      setBulkDispatchDistribution('SINGLE_PAYLOAD');
                    }}
                    className="bg-amber-100 hover:bg-amber-200 text-amber-950 text-[10px] font-bold uppercase px-2.5 py-1 border border-amber-400 cursor-pointer"
                  >
                    Master Voucher Key
                  </button>
                </div>
              </div>

              {/* Optional Custom Delivery Note */}
              <div className="space-y-1 pt-2 border-t border-gray-300">
                <label className="block text-[11px] font-bold uppercase text-[#141414]">
                  Optional Custom Delivery Note (Appended to Customer)
                </label>
                <input
                  type="text"
                  value={bulkCustomNote}
                  onChange={(e) => setBulkCustomNote(e.target.value)}
                  placeholder="e.g. Thanks for your order! Contact @admin for activation assistance."
                  className="w-full bg-white border border-[#141414] p-2 text-xs font-mono"
                />
              </div>
            </div>

            {/* Right Column: Order Selection & Preview Table */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F4F3F0] p-3 border border-[#141414]">
                <span className="text-xs font-bold uppercase text-[#141414] flex items-center space-x-1.5">
                  <CheckSquare className="w-4 h-4 text-emerald-600" />
                  <span>2. Select Orders to Dispatch ({filteredOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH').length} Pending)</span>
                </span>

                <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectAllBulkOrders(
                        filteredOrders.filter((o) => o.deliveryStatus === 'WAITING_DISPATCH')
                      )
                    }
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase px-2 py-1 cursor-pointer"
                  >
                    Select All Pending
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectAllBulkOrders(
                        filteredOrders.filter(
                          (o) => o.deliveryStatus === 'WAITING_DISPATCH' && o.productCode.startsWith('KEX')
                        )
                      )
                    }
                    className="bg-purple-100 hover:bg-purple-200 text-purple-900 border border-purple-400 font-bold uppercase px-2 py-1 cursor-pointer"
                  >
                    [KEX] Only
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSelectAllBulkOrders(
                        filteredOrders.filter(
                          (o) => o.deliveryStatus === 'WAITING_DISPATCH' && o.productCode.startsWith('BOT')
                        )
                      )
                    }
                    className="bg-cyan-100 hover:bg-cyan-200 text-cyan-900 border border-cyan-400 font-bold uppercase px-2 py-1 cursor-pointer"
                  >
                    [BOT] Only
                  </button>
                  <button
                    type="button"
                    onClick={handleDeselectAllBulkOrders}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold uppercase px-2 py-1 cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              {/* Order Selection Table */}
              <div className="overflow-x-auto border border-[#141414]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#141414] text-white uppercase text-[10px]">
                      <th className="p-2 border border-[#262626] text-center w-8">
                        <CheckSquare className="w-3.5 h-3.5 mx-auto" />
                      </th>
                      <th className="p-2 border border-[#262626]">Order ID</th>
                      <th className="p-2 border border-[#262626]">Code / Title</th>
                      <th className="p-2 border border-[#262626]">Customer</th>
                      <th className="p-2 border border-[#262626]">Amount</th>
                      <th className="p-2 border border-[#262626]">Status</th>
                      <th className="p-2 border border-[#262626]">Assigned Key Payload Preview</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-6 text-center text-[#666666] italic bg-[#F4F3F0]">
                          No manual delivery orders found matching active search/filter.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const isSelected = selectedBulkOrderIds.includes(ord.id);
                        const isPending = ord.deliveryStatus === 'WAITING_DISPATCH';

                        // Calculate assigned key payload preview
                        let previewKey = '-';
                        if (isSelected && isPending) {
                          if (bulkDispatchDistribution === 'SINGLE_PAYLOAD') {
                            previewKey = bulkKeyPayload.trim() || 'Awaiting single key input...';
                          } else {
                            const keysArray = bulkKeyPayload
                              .split('\n')
                              .map((k) => k.trim())
                              .filter(Boolean);
                            const idx = selectedBulkOrderIds.indexOf(ord.id);
                            if (keysArray.length > 0) {
                              previewKey = keysArray[idx] || `${keysArray[keysArray.length - 1]} (reused)`;
                            } else {
                              previewKey = 'Awaiting multi-line key input...';
                            }
                          }
                        }

                        return (
                          <tr
                            key={ord.id}
                            className={`border-b border-[#141414] transition-colors ${
                              isSelected ? 'bg-amber-50/80 font-medium' : isPending ? 'bg-white hover:bg-gray-50' : 'bg-gray-100 opacity-60'
                            }`}
                          >
                            <td className="p-2 text-center border-r border-[#141414]">
                              <input
                                type="checkbox"
                                disabled={!isPending}
                                checked={isSelected}
                                onChange={() => handleToggleSelectBulkOrder(ord.id)}
                                className="w-4 h-4 cursor-pointer accent-amber-500 disabled:cursor-not-allowed"
                              />
                            </td>

                            <td className="p-2 font-bold text-[#141414] border-r border-[#141414]">
                              {ord.id}
                              <span className="block text-[9px] text-[#666666] font-normal">
                                {ord.timestamp ? ord.timestamp.split(' ')[0] : '2026-08-01'}
                              </span>
                            </td>

                            <td className="p-2 border-r border-[#141414]">
                              <span className="font-bold text-amber-700 block">{ord.productCode}</span>
                              <span className="text-[10px] text-[#666666] truncate max-w-[120px] block">
                                {ord.productName}
                              </span>
                            </td>

                            <td className="p-2 text-cyan-800 font-bold border-r border-[#141414]">
                              {ord.customerTelegramUser}
                            </td>

                            <td className="p-2 font-bold text-emerald-800 border-r border-[#141414]">
                              ${ord.amountUsd.toFixed(2)}
                            </td>

                            <td className="p-2 border-r border-[#141414]">
                              <span
                                className={`text-[9px] font-bold px-1.5 py-0.5 border ${
                                  isPending
                                    ? 'bg-amber-100 text-amber-900 border-amber-500'
                                    : 'bg-emerald-100 text-emerald-900 border-emerald-500'
                                }`}
                              >
                                {ord.deliveryStatus}
                              </span>
                            </td>

                            <td className="p-2 text-[11px]">
                              {isPending ? (
                                <code
                                  className={`px-1.5 py-0.5 border text-[10px] font-mono block truncate max-w-[180px] ${
                                    isSelected
                                      ? 'bg-amber-100 border-amber-400 text-amber-950 font-bold'
                                      : 'bg-gray-100 border-gray-300 text-gray-500 italic'
                                  }`}
                                >
                                  {previewKey}
                                </code>
                              ) : (
                                <span className="text-[10px] text-emerald-700 font-bold flex items-center space-x-1">
                                  <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                  <span>Fulfilled</span>
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Main Execute Action CTA Button */}
              <div className="pt-2">
                <button
                  type="button"
                  disabled={
                    selectedBulkOrderIds.length === 0 || !bulkKeyPayload.trim() || isBulkDispatching
                  }
                  onClick={handleExecuteBulkDispatch}
                  className={`w-full font-bold text-sm uppercase py-3 border-2 border-[#141414] cursor-pointer flex items-center justify-center space-x-2 shadow-md transition-all ${
                    selectedBulkOrderIds.length > 0 && bulkKeyPayload.trim() && !isBulkDispatching
                      ? 'bg-amber-400 hover:bg-amber-300 text-[#141414]'
                      : 'bg-gray-200 text-gray-500 border-gray-400 cursor-not-allowed'
                  }`}
                >
                  <Zap className={`w-4 h-4 ${isBulkDispatching ? 'animate-spin text-amber-900' : 'text-[#141414]'}`} />
                  <span>
                    {isBulkDispatching
                      ? 'Processing Simultaneous Bulk Dispatch...'
                      : `⚡ Process & Dispatch ${selectedBulkOrderIds.length} Selected Order(s) Simultaneously`}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 6: MULTI-SUPPLIER BULK MANIFEST PROCESSING */}
      {activeSubTab === 'bulk' && (
        <div className="bg-white border-2 border-[#141414] p-5 space-y-6 font-mono">
          <div className="border-b border-[#141414] pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2">
                <UploadCloud className="w-5 h-5 text-purple-600" />
                <h3 className="text-sm font-bold uppercase text-[#141414]">
                  Multi-Supplier Bulk Manifest Upload &amp; Format Mapper
                </h3>
                <span className="bg-purple-100 text-purple-900 border border-purple-500 text-[10px] font-bold px-2 py-0.5 uppercase">
                  SIMULTANEOUS PROCESSING
                </span>
              </div>
              <p className="text-xs text-[#666666] mt-1">
                Paste or upload raw JSON manifests containing items from multiple supplier platforms simultaneously. Mapped items are auto-coded with <strong className="text-[#141414]">[BotPrefix]+Serial</strong> and transformed into the standard curated catalog schema.
              </p>
            </div>

            {/* Quick Sample Presets & File Upload Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <label className="bg-[#141414] hover:bg-[#262626] text-white font-bold text-xs uppercase px-3 py-2 border border-[#141414] cursor-pointer flex items-center space-x-1.5 shadow-sm">
                <Upload className="w-3.5 h-3.5 text-purple-300" />
                <span>Upload .JSON File</span>
                <input
                  type="file"
                  accept=".json,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>

              <button
                onClick={() => {
                  setRawJsonInput(SAMPLE_MULTI_SUPPLIER_MANIFEST_MIXED);
                  const items = parseBulkJsonManifest(SAMPLE_MULTI_SUPPLIER_MANIFEST_MIXED);
                  setBulkParsedItems(items);
                }}
                className="bg-purple-100 hover:bg-purple-200 text-purple-950 font-bold text-xs uppercase px-3 py-2 border border-purple-500 cursor-pointer flex items-center space-x-1"
              >
                <Zap className="w-3.5 h-3.5 text-purple-600" />
                <span>Sample Manifest (4 Suppliers)</span>
              </button>

              <button
                onClick={() => {
                  setRawJsonInput(SAMPLE_AI_MANIFEST);
                  const items = parseBulkJsonManifest(SAMPLE_AI_MANIFEST);
                  setBulkParsedItems(items);
                }}
                className="bg-cyan-100 hover:bg-cyan-200 text-cyan-950 font-bold text-xs uppercase px-3 py-2 border border-cyan-500 cursor-pointer"
              >
                AI Manifest
              </button>

              <button
                onClick={() => {
                  setRawJsonInput(SAMPLE_GAMING_MANIFEST);
                  const items = parseBulkJsonManifest(SAMPLE_GAMING_MANIFEST);
                  setBulkParsedItems(items);
                }}
                className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-xs uppercase px-3 py-2 border border-amber-500 cursor-pointer"
              >
                Gaming Manifest
              </button>
            </div>
          </div>

          {bulkImportSuccessMsg && (
            <div className="bg-emerald-100 border-2 border-emerald-600 text-emerald-950 p-3 text-xs font-bold flex items-center justify-between space-x-2">
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>{bulkImportSuccessMsg}</span>
              </div>
              <button
                onClick={() => setActiveSubTab('curation')}
                className="bg-emerald-700 hover:bg-emerald-800 text-white text-[10px] uppercase font-bold px-2 py-1 flex items-center space-x-1 cursor-pointer"
              >
                <span>View Curated Products</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          )}

          {/* JSON Textarea Editor & Live Mapper Control */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-3 bg-[#F4F3F0] p-4 border border-[#141414]">
              <div className="flex items-center justify-between border-b border-gray-300 pb-2">
                <div className="flex items-center space-x-1.5 text-xs font-bold uppercase text-[#141414]">
                  <FileJson className="w-4 h-4 text-purple-600" />
                  <span>Raw JSON Input Payload</span>
                </div>
                <button
                  onClick={() => {
                    setRawJsonInput('');
                    setBulkParsedItems([]);
                  }}
                  className="text-[10px] font-bold text-rose-600 hover:underline uppercase flex items-center space-x-1"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Clear</span>
                </button>
              </div>

              <textarea
                value={rawJsonInput}
                onChange={(e) => {
                  setRawJsonInput(e.target.value);
                  const items = parseBulkJsonManifest(e.target.value);
                  setBulkParsedItems(items);
                }}
                placeholder="Paste multi-supplier JSON manifest array here..."
                rows={14}
                className="w-full font-mono text-xs p-3 bg-white border border-[#141414] focus:ring-1 focus:ring-purple-500 outline-none resize-none leading-relaxed text-[#141414]"
              />

              <button
                onClick={() => handleParseJson()}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs uppercase py-2.5 border border-[#141414] cursor-pointer flex items-center justify-center space-x-2 shadow-sm"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Re-Parse &amp; Validate Manifest</span>
              </button>
            </div>

            {/* Mapped Candidates Table & Summary Analytics */}
            <div className="lg:col-span-2 space-y-4">
              {/* Summary Metric Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="bg-purple-50 p-3 border border-purple-400 space-y-1">
                  <div className="text-[10px] font-bold text-purple-900 uppercase flex items-center justify-between">
                    <span>Detected Suppliers</span>
                    <Network className="w-3.5 h-3.5 text-purple-700" />
                  </div>
                  <div className="text-xl font-bold text-purple-950">
                    {bulkSummaryStats.uniqueSuppliers} Platforms
                  </div>
                  <div className="text-[10px] text-purple-800 font-bold">Simultaneous Integration</div>
                </div>

                <div className="bg-cyan-50 p-3 border border-cyan-400 space-y-1">
                  <div className="text-[10px] font-bold text-cyan-900 uppercase flex items-center justify-between">
                    <span>Mapped Items</span>
                    <Package className="w-3.5 h-3.5 text-cyan-700" />
                  </div>
                  <div className="text-xl font-bold text-cyan-950">
                    {bulkSummaryStats.selectedCount} / {bulkSummaryStats.totalCount} Selected
                  </div>
                  <div className="text-[10px] text-cyan-800 font-bold">{bulkSummaryStats.totalStock} Total Stock Qty</div>
                </div>

                <div className="bg-emerald-50 p-3 border border-emerald-400 space-y-1">
                  <div className="text-[10px] font-bold text-emerald-900 uppercase flex items-center justify-between">
                    <span>Retail Catalog Value</span>
                    <DollarSign className="w-3.5 h-3.5 text-emerald-700" />
                  </div>
                  <div className="text-xl font-bold text-emerald-950">${bulkSummaryStats.totalRetailValue}</div>
                  <div className="text-[10px] text-emerald-800 font-bold">Cost: ${bulkSummaryStats.totalCostValue}</div>
                </div>

                <div className="bg-amber-50 p-3 border border-amber-400 space-y-1">
                  <div className="text-[10px] font-bold text-amber-900 uppercase flex items-center justify-between">
                    <span>Est. Profit Margin</span>
                    <TrendingUp className="w-3.5 h-3.5 text-amber-700" />
                  </div>
                  <div className="text-xl font-bold text-amber-950">+${bulkSummaryStats.totalProfitUsd}</div>
                  <div className="text-[10px] text-amber-800 font-bold">Avg {bulkSummaryStats.avgMarginPercent}% Margin</div>
                </div>
              </div>

              {/* Batch Markup & Selection Controls Bar */}
              <div className="bg-[#F4F3F0] p-3 border border-[#141414] flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] font-bold text-[#666666] uppercase flex items-center space-x-1">
                    <Percent className="w-3 h-3 text-purple-600" />
                    <span>Batch Price Markup:</span>
                  </span>
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => handleApplyBatchMarkup(30)}
                      className="bg-white hover:bg-purple-50 text-purple-900 font-bold text-[10px] px-2 py-1 border border-[#141414] uppercase cursor-pointer"
                    >
                      +30%
                    </button>
                    <button
                      onClick={() => handleApplyBatchMarkup(50)}
                      className="bg-white hover:bg-purple-50 text-purple-900 font-bold text-[10px] px-2 py-1 border border-[#141414] uppercase cursor-pointer"
                    >
                      +50%
                    </button>
                    <button
                      onClick={() => handleApplyBatchMarkup(75)}
                      className="bg-white hover:bg-purple-50 text-purple-900 font-bold text-[10px] px-2 py-1 border border-[#141414] uppercase cursor-pointer"
                    >
                      +75%
                    </button>
                    <button
                      onClick={() => handleApplyBatchMarkup(100)}
                      className="bg-white hover:bg-purple-50 text-purple-900 font-bold text-[10px] px-2 py-1 border border-[#141414] uppercase cursor-pointer"
                    >
                      +100%
                    </button>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleToggleSelectAllBulk(true)}
                    className="text-[10px] font-bold text-cyan-800 hover:underline uppercase cursor-pointer"
                  >
                    Select All ({bulkParsedItems.length})
                  </button>
                  <span className="text-[#A3A3A3]">|</span>
                  <button
                    onClick={() => handleToggleSelectAllBulk(false)}
                    className="text-[10px] font-bold text-[#666666] hover:underline uppercase cursor-pointer"
                  >
                    Deselect All
                  </button>
                </div>
              </div>

              {/* Mapped Candidates Preview Table */}
              <div className="overflow-x-auto border border-[#141414]">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#141414] text-white uppercase text-[10px]">
                      <th className="p-2 border border-[#262626] text-center w-8">
                        <CheckSquare className="w-3.5 h-3.5 mx-auto" />
                      </th>
                      <th className="p-2 border border-[#262626]">Product Code</th>
                      <th className="p-2 border border-[#262626]">Supplier &amp; Bot</th>
                      <th className="p-2 border border-[#262626]">Item Name</th>
                      <th className="p-2 border border-[#262626]">Cost Price</th>
                      <th className="p-2 border border-[#262626]">Retail Price</th>
                      <th className="p-2 border border-[#262626]">Profit Margin</th>
                      <th className="p-2 border border-[#262626]">Stock</th>
                      <th className="p-2 border border-[#262626]">Validation Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulkParsedItems.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-6 text-center text-[#666666] italic bg-[#F4F3F0]">
                          No JSON manifest items mapped. Paste a multi-supplier manifest or click a sample preset above to begin.
                        </td>
                      </tr>
                    ) : (
                      bulkParsedItems.map((item) => {
                        const marginUsd = (item.retailPriceUsd - item.costPriceUsd).toFixed(2);
                        const marginPercent = item.costPriceUsd > 0
                          ? (((item.retailPriceUsd - item.costPriceUsd) / item.costPriceUsd) * 100).toFixed(0)
                          : '0';

                        return (
                          <tr key={item.tempId} className={`border-b border-[#141414] ${item.selected ? 'bg-white' : 'bg-gray-100 opacity-60'}`}>
                            <td className="p-2 text-center border-r border-[#141414]">
                              <input
                                type="checkbox"
                                checked={item.selected}
                                onChange={(e) => {
                                  const checked = e.target.checked;
                                  setBulkParsedItems((prev) =>
                                    prev.map((i) => (i.tempId === item.tempId ? { ...i, selected: checked } : i))
                                  );
                                }}
                                className="w-4 h-4 cursor-pointer accent-purple-600"
                              />
                            </td>

                            <td className="p-2 font-bold text-purple-900 border-r border-[#141414]">
                              <input
                                type="text"
                                value={item.productCode}
                                onChange={(e) => {
                                  const val = e.target.value.toUpperCase();
                                  setBulkParsedItems((prev) =>
                                    prev.map((i) => (i.tempId === item.tempId ? { ...i, productCode: val } : i))
                                  );
                                }}
                                className="w-20 p-1 font-bold border border-gray-300 text-xs text-purple-900 bg-purple-50 focus:bg-white"
                              />
                            </td>

                            <td className="p-2 border-r border-[#141414]">
                              <span className="bg-purple-100 text-purple-900 border border-purple-400 font-bold text-[10px] px-1.5 py-0.5 uppercase block w-max">
                                {item.supplierBotPrefix}
                              </span>
                              <span className="text-[10px] text-cyan-800 font-bold block truncate max-w-[120px]">
                                {item.supplierBotName}
                              </span>
                            </td>

                            <td className="p-2 font-bold text-[#141414] border-r border-[#141414]">
                              <input
                                type="text"
                                value={item.name}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setBulkParsedItems((prev) =>
                                    prev.map((i) => (i.tempId === item.tempId ? { ...i, name: val } : i))
                                  );
                                }}
                                className="w-full p-1 font-bold border border-gray-300 text-xs text-[#141414]"
                              />
                              <span className="text-[10px] text-[#666666] font-normal block">{item.category}</span>
                            </td>

                            <td className="p-2 font-bold text-[#141414] border-r border-[#141414]">
                              ${item.costPriceUsd.toFixed(2)}
                            </td>

                            <td className="p-2 border-r border-[#141414]">
                              <div className="flex items-center space-x-1">
                                <span className="text-emerald-700 font-bold">$</span>
                                <input
                                  type="number"
                                  step="0.01"
                                  value={item.retailPriceUsd}
                                  onChange={(e) => {
                                    const val = parseFloat(e.target.value) || 0;
                                    setBulkParsedItems((prev) =>
                                      prev.map((i) =>
                                        i.tempId === item.tempId
                                          ? {
                                              ...i,
                                              retailPriceUsd: val,
                                              validationStatus: val > i.costPriceUsd ? 'READY' : 'WARNING_LOW_MARGIN',
                                              validationMsg: val > i.costPriceUsd ? 'Valid & Ready for Curation' : 'Warning: Retail price lower than cost',
                                            }
                                          : i
                                      )
                                    );
                                  }}
                                  className="w-16 p-1 font-bold border border-emerald-400 text-xs text-emerald-900 bg-emerald-50 focus:bg-white"
                                />
                              </div>
                            </td>

                            <td className="p-2 border-r border-[#141414] font-bold text-amber-800">
                              +${marginUsd}
                              <span className="block text-[10px] text-amber-700">({marginPercent}%)</span>
                            </td>

                            <td className="p-2 border-r border-[#141414]">
                              <input
                                type="number"
                                value={item.stock}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value, 10) || 0;
                                  setBulkParsedItems((prev) =>
                                    prev.map((i) => (i.tempId === item.tempId ? { ...i, stock: val } : i))
                                  );
                                }}
                                className="w-14 p-1 font-bold border border-gray-300 text-xs text-center"
                              />
                            </td>

                            <td className="p-2">
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 border uppercase ${
                                  item.validationStatus === 'READY'
                                    ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                                    : 'bg-amber-100 text-amber-900 border-amber-500'
                                }`}
                              >
                                {item.validationStatus === 'READY' ? 'READY FOR CURATION' : 'LOW MARGIN WARN'}
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Main Execute Action CTA */}
              {bulkParsedItems.length > 0 && (
                <button
                  onClick={handleExecuteBulkImport}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm uppercase py-3 border-2 border-[#141414] cursor-pointer flex items-center justify-center space-x-2 shadow-md transition-all"
                >
                  <Package className="w-4 h-4 text-emerald-200" />
                  <span>
                    Process &amp; Import {bulkSummaryStats.selectedCount} Selected Multi-Supplier Products
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
