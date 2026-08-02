import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { SellingBotManager } from './components/SellingBotManager';
import { BroadcasterCluster } from './components/BroadcasterCluster';
import { SupplierApiHub } from './components/SupplierApiHub';
import { AIStudioManager } from './components/AIStudioManager';
import { SettingsManager } from './components/SettingsManager';
import { DepositWalletHub } from './components/DepositWalletHub';
import {
  OrderNotificationToast,
  OrderToastNotification,
} from './components/OrderNotificationToast';

import {
  AnnouncerBot,
  CuratedProduct,
  DepositTransaction,
  GoogleSheetsConfig,
  MainBotConfig,
  ManualDeliveryOrder,
  MediaAttachment,
  PaymentWalletConfig,
  SecurityLog,
  ShopConfig,
  SupplierApiConfig,
  SupplierRawProduct,
  UserAccount,
} from './types';

import {
  DEFAULT_PAYMENT_WALLETS,
  DEFAULT_SHOP_CONFIG,
  INITIAL_ANNOUNCER_BOTS,
  INITIAL_CURATED_PRODUCTS,
  INITIAL_DEPOSIT_TRANSACTIONS,
  INITIAL_GOOGLE_SHEETS_CONFIG,
  INITIAL_MAIN_BOT,
  INITIAL_MANUAL_DELIVERY_ORDERS,
  INITIAL_MEDIA_LIBRARY,
  INITIAL_SUPPLIER_APIS,
  INITIAL_SUPPLIER_RAW_PRODUCTS,
  INITIAL_USER_ACCOUNTS,
} from './data/mockData';

export default function App() {
  const [shopConfig, setShopConfig] = useState<ShopConfig>(DEFAULT_SHOP_CONFIG);
  const [mainBot, setMainBot] = useState<MainBotConfig>(INITIAL_MAIN_BOT);
  const [mediaLibrary, setMediaLibrary] = useState<MediaAttachment[]>(INITIAL_MEDIA_LIBRARY);
  const [announcerBots, setAnnouncerBots] = useState<AnnouncerBot[]>(INITIAL_ANNOUNCER_BOTS);
  const [suppliers, setSuppliers] = useState<SupplierApiConfig[]>(INITIAL_SUPPLIER_APIS);
  const [rawSupplierProducts, setRawSupplierProducts] = useState<SupplierRawProduct[]>(INITIAL_SUPPLIER_RAW_PRODUCTS);
  const [curatedProducts, setCuratedProducts] = useState<CuratedProduct[]>(INITIAL_CURATED_PRODUCTS);
  const [manualDeliveryOrders, setManualDeliveryOrders] = useState<ManualDeliveryOrder[]>(INITIAL_MANUAL_DELIVERY_ORDERS);
  const [securityLogs, setSecurityLogs] = useState<SecurityLog[]>([]);

  // Deposits & Wallet Payment Gateways state
  const [wallets, setWallets] = useState<PaymentWalletConfig>(DEFAULT_PAYMENT_WALLETS);
  const [deposits, setDeposits] = useState<DepositTransaction[]>(INITIAL_DEPOSIT_TRANSACTIONS);
  const [googleSheetsConfig, setGoogleSheetsConfig] = useState<GoogleSheetsConfig>(INITIAL_GOOGLE_SHEETS_CONFIG);

  // User Accounts & Active Account Session State
  const [userAccounts, setUserAccounts] = useState<UserAccount[]>(INITIAL_USER_ACCOUNTS);
  const [activeUserAccount, setActiveUserAccount] = useState<UserAccount>(INITIAL_USER_ACCOUNTS[0]);

  const [activeTab, setActiveTab] = useState<
    'selling-bot' | 'broadcasters' | 'supplier-apis' | 'deposit-wallets' | 'ai-studio' | 'settings'
  >('selling-bot');

  // Notification Toast State & Order Snapshot Reference
  const [toastNotifications, setToastNotifications] = useState<OrderToastNotification[]>([]);
  const prevOrdersRef = useRef<Map<string, ManualDeliveryOrder>>(new Map());
  const initialLoadDoneRef = useRef(false);

  // Comparator: Check for new manual delivery orders or status updates
  const compareAndNotifyOrders = (newOrders: ManualDeliveryOrder[]) => {
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const prevMap = prevOrdersRef.current;
    const newToasts: OrderToastNotification[] = [];

    // On initial mount, seed the ref map without firing toasts for historical items
    if (!initialLoadDoneRef.current) {
      newOrders.forEach((o) => prevMap.set(o.id, { ...o }));
      initialLoadDoneRef.current = true;
      return;
    }

    newOrders.forEach((o) => {
      const prev = prevMap.get(o.id);

      if (!prev) {
        // Brand new order created!
        newToasts.push({
          id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          orderId: o.id,
          type: 'NEW_ORDER',
          customerUser: o.customerTelegramUser,
          productCode: o.productCode,
          productName: o.productName,
          amountUsd: o.amountUsd,
          newStatus: o.deliveryStatus,
          timestamp: nowStr,
          notes: o.notes || 'New order submitted via Selling Bot /Get/Product trigger.',
        });
      } else {
        // Check for delivery status change
        if (prev.deliveryStatus !== o.deliveryStatus) {
          const type = o.deliveryStatus === 'DELIVERED' ? 'DISPATCHED' : 'STATUS_CHANGED';
          newToasts.push({
            id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            orderId: o.id,
            type,
            customerUser: o.customerTelegramUser,
            productCode: o.productCode,
            productName: o.productName,
            amountUsd: o.amountUsd,
            oldStatus: prev.deliveryStatus,
            newStatus: o.deliveryStatus,
            timestamp: nowStr,
            notes: o.notes || `Order status updated to ${o.deliveryStatus}`,
          });
        }
        // Check for payment status change (e.g. UNPAID -> PAID or auto-detected)
        else if (prev.paymentStatus !== o.paymentStatus && o.paymentStatus === 'PAID') {
          newToasts.push({
            id: `toast_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            orderId: o.id,
            type: 'PAYMENT_CONFIRMED',
            customerUser: o.customerTelegramUser,
            productCode: o.productCode,
            productName: o.productName,
            amountUsd: o.amountUsd,
            oldStatus: prev.paymentStatus,
            newStatus: 'PAID',
            timestamp: nowStr,
            notes: o.notes || 'Payment auto-detected & confirmed on blockchain/UPI ledger.',
          });
        }
      }

      // Update map snapshot
      prevMap.set(o.id, { ...o });
    });

    if (newToasts.length > 0) {
      setToastNotifications((prev) => [...newToasts, ...prev]);
    }
  };

  // Real-time Backend Polling Interval (every 4 seconds)
  useEffect(() => {
    // Initial fetch for users
    const fetchUsers = async () => {
      try {
        const res = await fetch('/api/users');
        if (res.ok) {
          const data = await res.json();
          if (data.users && data.users.length > 0) {
            setUserAccounts(data.users);
          }
        }
      } catch (e) {
        // Silent error on initial fetch
      }
    };
    fetchUsers();

    const pollOrders = async () => {
      try {
        const res = await fetch('/api/orders/manual-delivery');
        if (res.ok) {
          const data = await res.json();
          if (data.orders) {
            setManualDeliveryOrders(data.orders);
            compareAndNotifyOrders(data.orders);
          }
        }
      } catch (err) {
        // Silent error handling during dev polling
      }
    };

    const interval = setInterval(pollOrders, 4000);
    return () => clearInterval(interval);
  }, []);

  // Handlers for User Account Management
  const handleCreateUser = async (userData: { name: string; email: string; role: 'Admin' | 'Teammate'; telegramHandle?: string }) => {
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.users) setUserAccounts(data.users);
      }
    } catch (err) {
      console.error('Error creating user account:', err);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
      if (res.ok) {
        const data = await res.json();
        if (data.users) setUserAccounts(data.users);
      }
    } catch (err) {
      console.error('Error deleting user account:', err);
    }
  };

  const handleUpdateUserStatus = async (userId: string, newStatus: 'ACTIVE' | 'SUSPENDED') => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.users) setUserAccounts(data.users);
      }
    } catch (err) {
      console.error('Error updating user status:', err);
    }
  };

  // Handlers for Toast Notifications
  const handleDismissToast = (id: string) => {
    setToastNotifications((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClearAllToasts = () => {
    setToastNotifications([]);
  };

  const handleSelectOrderFromToast = (_orderId: string) => {
    setActiveTab('supplier-apis');
  };

  // Trigger simulated order status change in backend for testing
  const handleTriggerTestOrderEvent = async () => {
    const sampleCodes = ['KEX001', 'SUP001', 'BOT001', 'KEX003'];
    const randomCode = sampleCodes[Math.floor(Math.random() * sampleCodes.length)];
    const users = ['@crypto_whiz_88', '@pro_reseller_v2', '@vip_alpha_trader', '@aex_member_99'];
    const randomUser = users[Math.floor(Math.random() * users.length)];

    await handleSimulateOrder(randomCode, randomUser);
  };


  // Handler: Update Shop Settings / Auth Tokens
  const handleUpdateConfigPartial = async (partial: Partial<ShopConfig>) => {
    const updated = { ...shopConfig, ...partial };
    setShopConfig(updated);

    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(partial),
      });
    } catch (err) {
      console.error('Failed to update config on server:', err);
    }
  };

  // Handler: Save Main Selling Bot
  const handleSaveMainBot = async (updated: MainBotConfig) => {
    setMainBot(updated);
    try {
      await fetch('/api/main-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
    } catch (err) {
      console.error('Failed to update main bot on server:', err);
    }
  };

  // Handler: Main Bot Broadcast
  const handleSendBroadcast = async (message: string, mediaUrl?: string) => {
    try {
      await fetch('/api/main-bot/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, mediaUrl }),
      });
    } catch (err) {
      console.error('Failed to send broadcast:', err);
    }
  };

  // Handler: Add/Update Broadcaster Bot
  const handleAddOrUpdateBroadcaster = async (botData: Partial<AnnouncerBot>) => {
    try {
      const res = await fetch('/api/broadcasters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(botData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.announcerBots) setAnnouncerBots(data.announcerBots);
      }
    } catch (err) {
      console.error('Failed to save broadcaster bot:', err);
    }
  };

  // Handler: Delete Broadcaster Bot
  const handleDeleteBroadcaster = async (id: string) => {
    setAnnouncerBots((prev) => prev.filter((b) => b.id !== id));
    try {
      await fetch(`/api/broadcasters/${id}`, { method: 'DELETE' });
    } catch (err) {
      console.error('Failed to delete broadcaster:', err);
    }
  };

  // Handler: Publish Product Update via Broadcaster
  const handlePublishToChannel = async (payload: {
    announcerBotId: string;
    targetChannel: string;
    postTitle: string;
    contentFormatted: string;
    productCode: string;
  }) => {
    try {
      const res = await fetch('/api/broadcasters/publish', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      return await res.json();
    } catch (err) {
      console.error('Failed to publish update to channel:', err);
    }
  };

  // Handler: Save Supplier API
  const handleAddOrUpdateSupplier = async (supplier: Partial<SupplierApiConfig>) => {
    try {
      const res = await fetch('/api/suppliers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(supplier),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.suppliers) setSuppliers(data.suppliers);
      }
    } catch (err) {
      console.error('Failed to save supplier config:', err);
    }
  };

  // Handler: Test Supplier API Fetch
  const handleTestFetchSupplier = async (supplierId: string) => {
    try {
      const res = await fetch('/api/suppliers/test-fetch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ supplierId }),
      });
      const data = await res.json();
      if (data.fetchedItems) {
        setRawSupplierProducts((prev) => [...data.fetchedItems, ...prev]);
      }
      return data;
    } catch (err) {
      console.error('Failed to fetch supplier catalog:', err);
    }
  };

  // Handler: Curate Product
  const handleSaveCuratedProduct = async (product: CuratedProduct) => {
    setCuratedProducts((prev) => [product, ...prev.filter((p) => p.id !== product.id)]);
    try {
      await fetch('/api/products/curated', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(product),
      });
    } catch (err) {
      console.error('Failed to save curated product:', err);
    }
  };

  // Handler: Simulate Order /Get/Product from customer
  const handleSimulateOrder = async (productCode: string, customerUser: string) => {
    try {
      const res = await fetch('/api/orders/get-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productCode, customerTelegramUser: customerUser }),
      });
      const data = await res.json();
      if (data.order) {
        setManualDeliveryOrders((prev) => [data.order, ...prev]);
      }
      return data;
    } catch (err) {
      console.error('Failed to process simulated order:', err);
    }
  };

  // Handler: Dispatch Manual Order
  const handleDispatchManualOrder = async (orderId: string, keyPayload: string) => {
    try {
      const res = await fetch('/api/orders/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, keyOrItemPayload: keyPayload }),
      });
      const data = await res.json();
      if (data.manualDeliveryOrders) {
        setManualDeliveryOrders(data.manualDeliveryOrders);
      }
      return data;
    } catch (err) {
      console.error('Failed to dispatch manual order:', err);
    }
  };

  // Handler: Dual AI Generation
  const handleGenerateAI = async (prompt: string, mode: 'content_studio' | 'ai_guardian') => {
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, mode }),
      });
      return await res.json();
    } catch (err) {
      console.error('AI generation request failed:', err);
    }
  };

  // Handler: Export Env
  const handleExportEnv = async () => {
    try {
      const res = await fetch('/api/env-export');
      return await res.text();
    } catch (err) {
      return '# Error exporting env';
    }
  };

  // Handler: Save Payment Wallets & Rates
  const handleSaveWallets = async (updatedWallets: PaymentWalletConfig) => {
    setWallets(updatedWallets);
    try {
      await fetch('/api/payment/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedWallets),
      });
    } catch (err) {
      console.error('Failed to save wallet configuration:', err);
    }
  };

  // Handler: Create Customer Deposit
  const handleCreateDeposit = async (payload: {
    customerTelegramUser: string;
    customerEmail: string;
    paymentMethod: 'USDT_BEP20' | 'USDT_TRC20' | 'INDIA_UPI';
    amountUsd: number;
    itemProductCode?: string;
    itemProductName?: string;
    txnHashOrUtr?: string;
  }) => {
    try {
      const res = await fetch('/api/deposits/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data.deposit) {
        setDeposits((prev) => [data.deposit, ...prev]);
        // Also refresh manual delivery orders if item code was passed
        if (payload.itemProductCode) {
          const ordRes = await fetch('/api/orders/manual-delivery');
          if (ordRes.ok) {
            const ordData = await ordRes.json();
            if (ordData.orders) setManualDeliveryOrders(ordData.orders);
          }
        }
      }
      return data;
    } catch (err) {
      console.error('Failed to create deposit:', err);
    }
  };

  // Handler: Trigger Auto Detect Response API
  const handleTriggerAutoDetect = async (depositId: string) => {
    try {
      const res = await fetch('/api/deposits/auto-detect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ depositId }),
      });
      const data = await res.json();
      if (data.deposit) {
        setDeposits((prev) => prev.map((d) => (d.id === depositId ? data.deposit : d)));
        if (data.googleSheetsConfig) setGoogleSheetsConfig(data.googleSheetsConfig);

        // Also refresh manual delivery orders to reflect auto-detected payment confirmation
        const ordRes = await fetch('/api/orders/manual-delivery');
        if (ordRes.ok) {
          const ordData = await ordRes.json();
          if (ordData.orders) setManualDeliveryOrders(ordData.orders);
        }
      }
      return data;
    } catch (err) {
      console.error('Failed to trigger auto detect response:', err);
    }
  };

  // Handler: Export Transition Records to Google Sheets in Google Drive
  const handleExportToSheets = async () => {
    try {
      const res = await fetch('/api/deposits/export-sheets', {
        method: 'POST',
      });
      const data = await res.json();
      if (data.googleSheetsConfig) {
        setGoogleSheetsConfig(data.googleSheetsConfig);
        setDeposits((prev) =>
          prev.map((d, idx) => ({ ...d, syncedToGoogleSheet: true, googleSheetRowIndex: idx + 2 }))
        );
      }
      return data;
    } catch (err) {
      console.error('Failed to export to Google Sheets:', err);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0] flex flex-col justify-between">
      <div>
        {/* Navbar */}
        <Navbar
          shopConfig={shopConfig}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          announcerBotsCount={announcerBots.length}
          suppliersCount={suppliers.length}
          activeUserAccount={activeUserAccount}
        />

        {/* Main Workspace */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'selling-bot' && (
            <SellingBotManager
              mainBot={mainBot}
              mediaLibrary={mediaLibrary}
              curatedProducts={curatedProducts}
              onSaveMainBot={handleSaveMainBot}
              onSendBroadcast={handleSendBroadcast}
              onSimulateOrder={handleSimulateOrder}
            />
          )}

          {activeTab === 'broadcasters' && (
            <BroadcasterCluster
              announcerBots={announcerBots}
              curatedProducts={curatedProducts}
              onAddOrUpdateBot={handleAddOrUpdateBroadcaster}
              onDeleteBot={handleDeleteBroadcaster}
              onPublishToChannel={handlePublishToChannel}
            />
          )}

          {activeTab === 'supplier-apis' && (
            <SupplierApiHub
              suppliers={suppliers}
              rawSupplierProducts={rawSupplierProducts}
              curatedProducts={curatedProducts}
              manualDeliveryOrders={manualDeliveryOrders}
              onAddOrUpdateSupplier={handleAddOrUpdateSupplier}
              onTestFetchSupplier={handleTestFetchSupplier}
              onSaveCuratedProduct={handleSaveCuratedProduct}
              onDispatchManualOrder={handleDispatchManualOrder}
            />
          )}

          {activeTab === 'deposit-wallets' && (
            <DepositWalletHub
              wallets={wallets}
              deposits={deposits}
              googleSheetsConfig={googleSheetsConfig}
              curatedProducts={curatedProducts}
              onSaveWallets={handleSaveWallets}
              onCreateDeposit={handleCreateDeposit}
              onTriggerAutoDetect={handleTriggerAutoDetect}
              onExportToSheets={handleExportToSheets}
            />
          )}

          {activeTab === 'ai-studio' && (
            <AIStudioManager
              shopConfig={shopConfig}
              onUpdateGuardianInstructions={(inst, enabled) =>
                handleUpdateConfigPartial({
                  aiGuardianInstructions: inst,
                  aiGuardianEnabled: enabled,
                })
              }
              onGenerateAI={handleGenerateAI}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsManager
              shopConfig={shopConfig}
              securityLogs={securityLogs}
              onSaveConfig={handleUpdateConfigPartial}
              onExportEnv={handleExportEnv}
              userAccounts={userAccounts}
              activeUserAccount={activeUserAccount}
              onSelectActiveUserAccount={setActiveUserAccount}
              onCreateUser={handleCreateUser}
              onDeleteUser={handleDeleteUser}
              onUpdateUserStatus={handleUpdateUserStatus}
            />
          )}
        </main>
      </div>

      {/* Industrial Footer */}
      <footer className="bg-[#141414] border-t-2 border-[#141414] text-[#E4E3E0] py-4 font-mono text-xs mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <strong className="text-white">{shopConfig.shopName}</strong> • High-Density Telegram Bot Control Panel
          </div>
          <div className="flex items-center space-x-4 text-[#A3A3A3]">
            <span>Auth Tokens: <strong className="text-amber-400">Settings Secured</strong></span>
            <span>Broadcasters: <strong className="text-cyan-400">{announcerBots.length}/10</strong></span>
            <span>AI Provider: <strong className="text-emerald-400">{shopConfig.aiGateway?.activeProvider.toUpperCase()}</strong></span>
          </div>
        </div>
      </footer>
      {/* Real-time Order Status Visual Notification Toast System */}
      <OrderNotificationToast
        notifications={toastNotifications}
        onDismissToast={handleDismissToast}
        onClearAll={handleClearAllToasts}
        onSelectOrder={handleSelectOrderFromToast}
        onTriggerTestOrderEvent={handleTriggerTestOrderEvent}
        onQuickDispatch={handleDispatchManualOrder}
      />
    </div>
  );
}
