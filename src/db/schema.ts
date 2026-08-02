import { relations } from 'drizzle-orm';
import { integer, pgTable, serial, text, timestamp, doublePrecision, boolean } from 'drizzle-orm/pg-core';

// Users table (linked to Firebase Auth UID)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(), // Firebase Auth UID
  email: text('email').notNull(),
  name: text('name'),
  role: text('role').default('admin'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Manual Delivery Orders table
export const orders = pgTable('orders', {
  id: text('id').primaryKey(), // Order TXN ID e.g. TXN_782190
  userId: integer('user_id').references(() => users.id),
  productCode: text('product_code').notNull(),
  productName: text('product_name').notNull(),
  customerTelegramUser: text('customer_telegram_user').notNull(),
  customerEmail: text('customer_email').notNull(),
  amountUsd: doublePrecision('amount_usd').notNull(),
  paymentStatus: text('payment_status').notNull().default('PAID'),
  deliveryStatus: text('delivery_status').notNull().default('WAITING_DISPATCH'),
  invoiceSent: boolean('invoice_sent').default(true),
  waitingNotificationSent: boolean('waiting_notification_sent').default(true),
  notes: text('notes'),
  timestamp: timestamp('timestamp').defaultNow(),
});

// Curated Products table
export const curatedProducts = pgTable('curated_products', {
  id: text('id').primaryKey(), // e.g. KEX001
  supplierId: text('supplier_id').notNull(),
  supplierBotName: text('supplier_bot_name').notNull(),
  supplierAdminHandle: text('supplier_admin_handle').notNull(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  costPriceUsd: doublePrecision('cost_price_usd').notNull(),
  retailPriceUsd: doublePrecision('retail_price_usd').notNull(),
  category: text('category').notNull(),
  mediaUrl: text('media_url').notNull(),
  stock: integer('stock').notNull().default(10),
  reliabilityRating: doublePrecision('reliability_rating').default(98),
  deliveryType: text('delivery_type').default('MANUAL_VIA_BOT'),
  isPublishedToSellingBot: boolean('is_published_to_selling_bot').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

// Bot Logs table
export const botLogs = pgTable('bot_logs', {
  id: serial('id').primaryKey(),
  logId: text('log_id').notNull(),
  timestamp: timestamp('timestamp').defaultNow(),
  type: text('type').notNull(),
  status: text('status').notNull(),
  details: text('details').notNull(),
  recipient: text('recipient').notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  orders: many(orders),
}));

export const ordersRelations = relations(orders, ({ one }) => ({
  user: one(users, {
    fields: [orders.userId],
    references: [users.id],
  }),
}));
