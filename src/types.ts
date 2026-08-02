export interface MenuButton {
  id: string;
  label: string;
  type: 'callback' | 'url' | 'web_app';
  target: string; // e.g., 'catalog', 'invoice', or 'https://t.me/admin'
  row: number; // 0, 1, 2
}

export interface MediaAttachment {
  id: string;
  title: string;
  type: 'gif' | 'photo' | 'video';
  url: string;
  category: 'welcome' | 'product_promo' | 'invoice' | 'announcement';
}

export interface MainBotConfig {
  botUsername: string;
  botToken: string;
  welcomeGifUrl: string;
  welcomeText: string;
  purchaseInstructions: string;
  helpText: string;
  invoiceTemplate: string;
  waitingDeliveryText: string;
  status: 'ONLINE' | 'PAUSED' | 'MAINTENANCE';
  menuButtons: MenuButton[];
  totalSubscribers: number;
}

export interface ChannelBinding {
  id: string;
  name: string;
  type: 'channel' | 'group';
  telegramHandle: string; // e.g., '@VIP_Deals_Channel'
  memberCount: number;
  status: 'CONNECTED' | 'ERROR';
}

export interface AnnouncerBot {
  id: string;
  name: string;
  botUsername: string; // e.g. '@announcer1_bot'
  token: string;
  status: 'ACTIVE' | 'STANDBY' | 'PAUSED';
  channels: ChannelBinding[];
  totalPostsSent: number;
  createdAt: string;
}

export interface SupplierApiConfig {
  id: string;
  supplierName: string;
  supplierBotName: string; // e.g., '@KEX_DIGITAL_BOT'
  supplierBotPrefix: string; // First 3 letters e.g. 'KEX'
  adminHandle: string; // e.g., '@kex_supplier_admin'
  endpointUrl: string; // e.g., 'https://api.supplier.com/v1/products'
  authType: 'bearer' | 'api_key' | 'none';
  apiKey: string;
  jsonMapping: {
    itemsPath: string; // e.g. 'data.products' or 'items'
    idPath: string; // e.g. 'code' or 'id'
    titlePath: string; // e.g. 'title' or 'name'
    pricePath: string; // e.g. 'wholesale_price'
    stockPath: string; // e.g. 'available_qty'
  };
  status: 'CONNECTED' | 'SYNC_OK' | 'ERROR';
  lastSync: string;
  reliabilityScore: number; // e.g. 98%
}

export interface SupplierRawProduct {
  rawId: string;
  supplierId: string;
  supplierName: string;
  supplierBotPrefix: string;
  suggestedCode: string; // e.g. KEX001
  title: string;
  description: string;
  costPriceUsd: number;
  supplierStock: number;
  isCurated: boolean;
}

export interface CuratedProduct {
  id: string; // Product Code e.g. KEX001
  supplierId: string;
  supplierBotName: string;
  supplierAdminHandle: string;
  name: string;
  description: string;
  costPriceUsd: number;
  retailPriceUsd: number;
  category: string;
  mediaUrl: string;
  stock: number;
  reliabilityRating: number; // 1-5 stars or %
  deliveryType: 'MANUAL_VIA_BOT' | 'AUTO_API';
  isPublishedToSellingBot: boolean;
  createdAt: string;
}

export interface ManualDeliveryOrder {
  id: string; // Order TXN ID
  productCode: string; // e.g. KEX001
  productName: string;
  customerTelegramUser: string;
  customerEmail: string;
  amountUsd: number;
  paymentStatus: 'PAID' | 'PENDING' | 'INVOICED';
  deliveryStatus: 'WAITING_DISPATCH' | 'DELIVERED' | 'CANCELLED';
  invoiceSent: boolean;
  waitingNotificationSent: boolean;
  timestamp: string;
  notes?: string;
}

export interface AIGatewayConfig {
  activeProvider: 'gemini' | 'openai_compatible';
  geminiModel: string; // e.g., 'gemini-2.5-flash'
  geminiApiKey: string;
  openaiBaseUrl: string; // e.g., 'https://api.openai.com/v1'
  openaiApiKey: string;
  openaiModel: string; // e.g., 'gpt-4o' or 'deepseek-chat'
}

export interface ShopConfig {
  shopName: string;
  defaultCurrency: string;
  authToken: string; // Hidden in Settings
  sslKeyStatus: 'REMOVED_DEPRECATED';
  aiGuardianInstructions: string;
  aiGuardianEnabled: boolean;
  aiGateway: AIGatewayConfig;
}

export interface BotLog {
  id: string;
  timestamp: string;
  type: 'broadcast' | 'order_notification' | 'token_rotation' | 'supplier_sync' | 'ai_guardian';
  status: 'sent' | 'queued' | 'failed';
  details: string;
  recipient: string;
}

export interface SecurityLog {
  id: string;
  timestamp: string;
  authType: 'AUTH_TOKEN' | 'LEGACY_SSL_KEY' | 'API_KEY';
  status: 'ACCEPTED' | 'BLOCKED_DEPRECATED' | 'REJECTED_UNAUTHORIZED';
  ip: string;
  endpoint: string;
  details: string;
  alertLevel?: 'info' | 'warning' | 'critical';
  eventType?: 'LOGIN_SUCCESS' | 'TOKEN_ROTATION' | 'SSL_DEPRECATED_ATTEMPT' | 'UNAUTHORIZED_ACCESS' | 'BRUTE_FORCE_SPIKE' | 'API_CALL' | 'SYSTEM_BACKUP_EXECUTED';
}

export interface ChannelPost {
  id: string;
  title: string;
  contentFormatted: string; // HTML / Markdown with emojis
  deepLinkUrl: string;
  hasInlineButtons: boolean;
  announcerBotId: string;
  targetChannel: string;
  sentAt: string;
}

export interface AnnouncementEngagementRecord {
  id: string;
  dayLabel: string;
  fullDate: string;
  announcementTitle: string;
  productCode: string;
  broadcastTime: string;
  timeCategory: 'MORNING' | 'AFTERNOON' | 'EVENING_PEAK' | 'NIGHT';
  channel: string;
  announcerBot: string;
  views: number;
  clicks: number;
  ordersGenerated: number;
  ctr: number;
}

export type PaymentMethodType = 'USDT_BEP20' | 'USDT_TRC20' | 'INDIA_UPI';

export interface PaymentWalletConfig {
  usdtBep20Address: string;
  usdtTrc20Address: string;
  upiId: string;
  upiMerchantName: string;
  inrExchangeRate: number; // custom INR rate per 1 USD e.g. 89.5
  autoDetectApiEnabled: boolean;
  autoDetectWebhookUrl: string;
  apiKey: string;
}

export interface DepositTransaction {
  id: string;
  customerTelegramUser: string;
  customerEmail: string;
  paymentMethod: PaymentMethodType;
  amountUsd: number;
  amountInr?: number;
  destinationWalletAddress: string;
  itemProductCode?: string;
  itemProductName?: string;
  txnHashOrUtr: string;
  status: 'PENDING' | 'AUTO_DETECTED_CONFIRMED' | 'FAILED' | 'MANUALLY_VERIFIED';
  apiDetectionResponse?: string;
  syncedToGoogleSheet: boolean;
  googleSheetRowIndex?: number;
  createdAt: string;
}

export interface GoogleSheetsConfig {
  connected: boolean;
  spreadsheetId?: string;
  spreadsheetUrl?: string;
  sheetName?: string;
  lastSyncedAt?: string;
  autoSyncEnabled: boolean;
}

export type UserRole = 'Admin' | 'Teammate';

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'ACTIVE' | 'SUSPENDED';
  telegramHandle?: string;
  avatarUrl?: string;
  createdAt: string;
  lastActive: string;
}


