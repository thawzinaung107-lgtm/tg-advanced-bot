import React, { useState } from 'react';
import {
  Wallet,
  QrCode,
  FileSpreadsheet,
  RefreshCw,
  CheckCircle2,
  Clock,
  ExternalLink,
  DollarSign,
  IndianRupee,
  ShieldCheck,
  Zap,
  Copy,
  Check,
  Send,
  Building2,
  Database,
  ArrowRightLeft,
} from 'lucide-react';
import {
  CuratedProduct,
  DepositTransaction,
  GoogleSheetsConfig,
  PaymentWalletConfig,
} from '../types';

interface DepositWalletHubProps {
  wallets: PaymentWalletConfig;
  deposits: DepositTransaction[];
  googleSheetsConfig: GoogleSheetsConfig;
  curatedProducts: CuratedProduct[];
  onSaveWallets: (wallets: PaymentWalletConfig) => Promise<void>;
  onCreateDeposit: (payload: {
    customerTelegramUser: string;
    customerEmail: string;
    paymentMethod: 'USDT_BEP20' | 'USDT_TRC20' | 'INDIA_UPI';
    amountUsd: number;
    itemProductCode?: string;
    itemProductName?: string;
    txnHashOrUtr?: string;
  }) => Promise<any>;
  onTriggerAutoDetect: (depositId: string) => Promise<any>;
  onExportToSheets: () => Promise<any>;
}

export const DepositWalletHub: React.FC<DepositWalletHubProps> = ({
  wallets,
  deposits,
  googleSheetsConfig,
  curatedProducts,
  onSaveWallets,
  onCreateDeposit,
  onTriggerAutoDetect,
  onExportToSheets,}) => {
  // Config state
  const [walletForm, setWalletForm] = useState<PaymentWalletConfig>({ ...wallets });
  const [isSavingWallets, setIsSavingWallets] = useState(false);
  const [walletSaveMsg, setWalletSaveMsg] = useState('');

  // Deposit Creator state
  const [customerUser, setCustomerUser] = useState('@crypto_trader_99');
  const [customerEmail, setCustomerEmail] = useState('trader@telegram.org');
  const [selectedMethod, setSelectedMethod] = useState<'USDT_BEP20' | 'USDT_TRC20' | 'INDIA_UPI'>('USDT_BEP20');
  const [depositAmountUsd, setDepositAmountUsd] = useState<number>(50);
  const [selectedProductCode, setSelectedProductCode] = useState<string>('');
  const [customHashUtr, setCustomHashUtr] = useState<string>('');
  const [isCreatingDeposit, setIsCreatingDeposit] = useState(false);
  const [depositCreateMsg, setDepositCreateMsg] = useState('');

  // Auto detect loading & Sheet export state
  const [autoDetectingId, setAutoDetectingId] = useState<string | null>(null);
  const [isExportingSheets, setIsExportingSheets] = useState(false);
  const [exportMsg, setExportMsg] = useState('');

  // Copy helper state
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveWalletConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingWallets(true);
    setWalletSaveMsg('');
    try {
      await onSaveWallets(walletForm);
      setWalletSaveMsg('✅ Wallet addresses and INR custom exchange rate saved successfully!');
    } catch (err) {
      setWalletSaveMsg('❌ Error saving wallet configuration.');
    } finally {
      setIsSavingWallets(false);
    }
  };

  const handleCreateDepositSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCreatingDeposit(true);
    setDepositCreateMsg('');

    const product = curatedProducts.find((p) => p.id === selectedProductCode);

    try {
      const res = await onCreateDeposit({
        customerTelegramUser: customerUser,
        customerEmail,
        paymentMethod: selectedMethod,
        amountUsd: depositAmountUsd,
        itemProductCode: product?.id,
        itemProductName: product?.name,
        txnHashOrUtr: customHashUtr,
      });

      if (res && res.deposit) {
        setDepositCreateMsg(`✅ Deposit ${res.deposit.id} created and stored in database ledger!`);
        setCustomHashUtr('');
      }
    } catch (err) {
      setDepositCreateMsg('❌ Failed to create deposit record.');
    } finally {
      setIsCreatingDeposit(false);
    }
  };

  const handleAutoDetectClick = async (depositId: string) => {
    setAutoDetectingId(depositId);
    try {
      await onTriggerAutoDetect(depositId);
    } catch (err) {
      console.error(err);
    } finally {
      setAutoDetectingId(null);
    }
  };

  const handleExportSheetsClick = async () => {
    setIsExportingSheets(true);
    setExportMsg('');
    try {
      const res = await onExportToSheets();
      if (res) {
        setExportMsg(`✅ ${res.exportedCount || deposits.length} transition records exported to Google Sheet in Google Drive!`);
      }
    } catch (err) {
      setExportMsg('❌ Failed to export transition records to Google Sheets.');
    } finally {
      setIsExportingSheets(false);
    }
  };

  // Calculations
  const calculatedInr = (depositAmountUsd * (walletForm.inrExchangeRate || 89.5)).toFixed(2);
  const totalVolumeUsd = deposits.reduce((sum, d) => sum + d.amountUsd, 0);
  const confirmedDepositsCount = deposits.filter((d) => d.status === 'AUTO_DETECTED_CONFIRMED').length;
  const pendingDepositsCount = deposits.filter((d) => d.status === 'PENDING').length;

  return (
    <div className="space-y-8">
      {/* Overview Banner */}
      <div className="bg-[#141414] text-[#E4E3E0] border-2 border-[#141414] p-6 shadow-md">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center space-x-2">
              <Wallet className="w-6 h-6 text-purple-400" />
              <h2 className="text-xl font-black font-mono tracking-tight uppercase text-white">
                Crypto & India UPI Payment Gateway Hub
              </h2>
            </div>
            <p className="text-xs font-mono text-[#A3A3A3] mt-1 max-w-2xl">
              Accept USDT on <strong>BEP-20 (Binance Smart Chain)</strong> & <strong>TRC-20 (TRON)</strong> networks, plus <strong>India UPI Payments</strong> at custom INR admin exchange rates. Includes auto-detect API callbacks, database transition logs, and Google Drive Sheets export.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="bg-[#262626] border border-[#383838] px-3 py-2">
              <span className="text-[#A3A3A3] block text-[10px]">TOTAL DEPOSITS VOLUME</span>
              <strong className="text-emerald-400 text-base">${totalVolumeUsd.toFixed(2)} USD</strong>
            </div>

            <div className="bg-[#262626] border border-[#383838] px-3 py-2">
              <span className="text-[#A3A3A3] block text-[10px]">CONFIRMED / PENDING</span>
              <span className="text-white text-sm font-bold">
                <span className="text-emerald-400">{confirmedDepositsCount} Confirmed</span> / <span className="text-amber-400">{pendingDepositsCount} Pending</span>
              </span>
            </div>

            <div className="bg-[#262626] border border-[#383838] px-3 py-2 flex flex-col justify-between">
              <span className="text-[#A3A3A3] text-[10px] flex items-center gap-1">
                <FileSpreadsheet className="w-3 h-3 text-emerald-400" /> GOOGLE DRIVE SHEET
              </span>
              <a
                href={googleSheetsConfig.spreadsheetUrl || '#'}
                target="_blank"
                rel="noreferrer"
                className="text-cyan-400 hover:underline text-xs font-bold flex items-center space-x-1"
              >
                <span>Open in Drive</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Admin Wallet Configuration */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#E4E3E0] border-2 border-[#141414] p-6 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <Building2 className="w-5 h-5 text-purple-700" />
                <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#141414]">
                  Admin Payment Wallets & Custom Rates
                </h3>
              </div>
              <span className="bg-purple-200 text-purple-900 border border-purple-400 font-mono text-[10px] font-bold px-2 py-0.5 uppercase">
                ADMIN CONFIGURED
              </span>
            </div>

            <form onSubmit={handleSaveWalletConfig} className="space-y-4 font-mono text-xs">
              {/* USDT BEP20 */}
              <div>
                <label className="block text-[#141414] font-bold mb-1 flex items-center justify-between">
                  <span>USDT (BEP-20) Binance Smart Chain Address</span>
                  <span className="text-[10px] text-[#666666]">BNB Chain Network</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={walletForm.usdtBep20Address}
                    onChange={(e) => setWalletForm({ ...walletForm, usdtBep20Address: e.target.value })}
                    placeholder="0x..."
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 pr-10 text-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(walletForm.usdtBep20Address, 'bep20')}
                    className="absolute right-2 top-2 text-[#666666] hover:text-[#141414]"
                    title="Copy Address"
                  >
                    {copiedKey === 'bep20' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* USDT TRC20 */}
              <div>
                <label className="block text-[#141414] font-bold mb-1 flex items-center justify-between">
                  <span>USDT (TRC-20) TRON Network Address</span>
                  <span className="text-[10px] text-[#666666]">TRON Network</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={walletForm.usdtTrc20Address}
                    onChange={(e) => setWalletForm({ ...walletForm, usdtTrc20Address: e.target.value })}
                    placeholder="T..."
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 pr-10 text-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => handleCopy(walletForm.usdtTrc20Address, 'trc20')}
                    className="absolute right-2 top-2 text-[#666666] hover:text-[#141414]"
                    title="Copy Address"
                  >
                    {copiedKey === 'trc20' ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* India UPI ID & Merchant */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#141414] font-bold mb-1">India UPI ID / VPA</label>
                  <input
                    type="text"
                    value={walletForm.upiId}
                    onChange={(e) => setWalletForm({ ...walletForm, upiId: e.target.value })}
                    placeholder="merchant@upi"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[#141414] font-bold mb-1">Merchant Title / Name</label>
                  <input
                    type="text"
                    value={walletForm.upiMerchantName}
                    onChange={(e) => setWalletForm({ ...walletForm, upiMerchantName: e.target.value })}
                    placeholder="AEX Payments India"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                    required
                  />
                </div>
              </div>

              {/* Custom Admin INR Exchange Rate */}
              <div className="p-3 bg-amber-50 border-2 border-amber-300">
                <label className="block text-[#141414] font-bold mb-1 flex items-center justify-between">
                  <span className="flex items-center space-x-1">
                    <IndianRupee className="w-4 h-4 text-amber-700" />
                    <span>Custom Admin INR Exchange Rate (INR per 1 USD)</span>
                  </span>
                  <span className="text-[10px] text-amber-800 font-bold uppercase">ADMIN SET</span>
                </label>
                <div className="flex items-center space-x-2">
                  <span className="text-[#141414] font-bold">$1.00 USD = ₹</span>
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    value={walletForm.inrExchangeRate}
                    onChange={(e) => setWalletForm({ ...walletForm, inrExchangeRate: parseFloat(e.target.value) || 89.5 })}
                    className="w-32 bg-white border-2 border-[#141414] px-3 py-1.5 text-[#141414] font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500"
                    required
                  />
                  <span className="text-xs text-[#555555]">INR (Indian Rupee)</span>
                </div>
                <p className="text-[10px] text-[#666666] mt-1">
                  Example: If set to ₹89.50, a $50.00 USD item or deposit will automatically require ₹4,475.00 INR via India UPI payment.
                </p>
              </div>

              {/* Auto Detect Callback Webhook */}
              <div>
                <label className="block text-[#141414] font-bold mb-1">API Auto-Detect Webhook URL / Callback Endpoint</label>
                <input
                  type="text"
                  value={walletForm.autoDetectWebhookUrl}
                  onChange={(e) => setWalletForm({ ...walletForm, autoDetectWebhookUrl: e.target.value })}
                  placeholder="https://api.aexdigital.net/v1/payment/callback"
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>

              {walletSaveMsg && (
                <div className="p-2 bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs font-bold">
                  {walletSaveMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingWallets}
                className="w-full bg-[#141414] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase py-2.5 px-4 border-2 border-[#141414] shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {isSavingWallets ? <RefreshCw className="w-4 h-4 animate-spin text-amber-400" /> : <ShieldCheck className="w-4 h-4 text-emerald-400" />}
                <span>Save Admin Wallets & Exchange Rates</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Customer Deposit Portal & Simulator */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-[#E4E3E0] border-2 border-[#141414] p-6 shadow-sm">
            <div className="flex items-center justify-between border-b-2 border-[#141414] pb-3 mb-4">
              <div className="flex items-center space-x-2">
                <QrCode className="w-5 h-5 text-cyan-600" />
                <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-[#141414]">
                  Customer Deposit Section & QR Portal
                </h3>
              </div>
              <span className="bg-cyan-100 text-cyan-900 border border-cyan-400 font-mono text-[10px] font-bold px-2 py-0.5 uppercase">
                DEPOSIT SIMULATION
              </span>
            </div>

            <form onSubmit={handleCreateDepositSubmit} className="space-y-4 font-mono text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#141414] font-bold mb-1">Customer Telegram User</label>
                  <input
                    type="text"
                    value={customerUser}
                    onChange={(e) => setCustomerUser(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[#141414] font-bold mb-1">Customer Email</label>
                  <input
                    type="email"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none"
                    required
                  />
                </div>
              </div>

              {/* Payment Method Selector */}
              <div>
                <label className="block text-[#141414] font-bold mb-1">Select Deposit Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedMethod('USDT_BEP20')}
                    className={`py-2 px-2 text-[11px] font-bold uppercase border-2 transition-all cursor-pointer ${
                      selectedMethod === 'USDT_BEP20'
                        ? 'bg-[#141414] text-amber-400 border-[#141414]'
                        : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
                    }`}
                  >
                    USDT (BEP 20)
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('USDT_TRC20')}
                    className={`py-2 px-2 text-[11px] font-bold uppercase border-2 transition-all cursor-pointer ${
                      selectedMethod === 'USDT_TRC20'
                        ? 'bg-[#141414] text-cyan-400 border-[#141414]'
                        : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
                    }`}
                  >
                    USDT (TRC 20)
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedMethod('INDIA_UPI')}
                    className={`py-2 px-2 text-[11px] font-bold uppercase border-2 transition-all cursor-pointer ${
                      selectedMethod === 'INDIA_UPI'
                        ? 'bg-[#141414] text-emerald-400 border-[#141414]'
                        : 'bg-white text-[#141414] border-[#141414] hover:bg-gray-100'
                    }`}
                  >
                    India UPI (INR)
                  </button>
                </div>
              </div>

              {/* Deposit Amount & Custom Conversion Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[#141414] font-bold mb-1">Deposit Amount ($ USD)</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2 text-[#141414] font-bold">$</span>
                    <input
                      type="number"
                      step="1"
                      min="1"
                      value={depositAmountUsd}
                      onChange={(e) => setDepositAmountUsd(parseFloat(e.target.value) || 10)}
                      className="w-full bg-white border-2 border-[#141414] pl-7 pr-3 py-2 text-[#141414] font-mono text-sm font-bold focus:outline-none"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[#141414] font-bold mb-1">Optional Linked Manual Item</label>
                  <select
                    value={selectedProductCode}
                    onChange={(e) => setSelectedProductCode(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-[#141414] font-mono text-xs focus:outline-none"
                  >
                    <option value="">-- General Deposit (No Item) --</option>
                    {curatedProducts.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.id} - {p.name} (${p.retailPriceUsd})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dynamic QR & Wallet Display Box */}
              <div className="p-4 bg-white border-2 border-[#141414] space-y-3">
                <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                  <span className="font-bold text-[#141414] uppercase text-[11px] flex items-center gap-1.5">
                    {selectedMethod === 'INDIA_UPI' ? (
                      <IndianRupee className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <DollarSign className="w-4 h-4 text-cyan-600" />
                    )}
                    <span>Payment Destination Wallet Details</span>
                  </span>
                  <span className="text-[10px] bg-gray-100 border border-gray-300 font-bold px-1.5 py-0.5">
                    {selectedMethod}
                  </span>
                </div>

                {selectedMethod === 'USDT_BEP20' && (
                  <div>
                    <div className="text-[11px] text-[#555555]">Target BSC Wallet Address (BEP-20):</div>
                    <div className="p-2 bg-gray-50 border border-gray-300 font-bold break-all text-xs flex items-center justify-between">
                      <span>{walletForm.usdtBep20Address}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(walletForm.usdtBep20Address, 'dep_bep20')}
                        className="text-purple-700 hover:underline text-[10px] font-bold ml-2 shrink-0"
                      >
                        {copiedKey === 'dep_bep20' ? 'COPIED!' : 'COPY'}
                      </button>
                    </div>
                  </div>
                )}

                {selectedMethod === 'USDT_TRC20' && (
                  <div>
                    <div className="text-[11px] text-[#555555]">Target TRON Wallet Address (TRC-20):</div>
                    <div className="p-2 bg-gray-50 border border-gray-300 font-bold break-all text-xs flex items-center justify-between">
                      <span>{walletForm.usdtTrc20Address}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(walletForm.usdtTrc20Address, 'dep_trc20')}
                        className="text-purple-700 hover:underline text-[10px] font-bold ml-2 shrink-0"
                      >
                        {copiedKey === 'dep_trc20' ? 'COPIED!' : 'COPY'}
                      </button>
                    </div>
                  </div>
                )}

                {selectedMethod === 'INDIA_UPI' && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-[#555555]">India UPI VPA ID:</span>
                      <strong className="text-emerald-700 font-bold">{walletForm.upiId}</strong>
                    </div>

                    <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-none flex items-center justify-between">
                      <div>
                        <div className="text-[10px] text-emerald-800 uppercase font-bold">Calculated India UPI Payment Amount</div>
                        <div className="text-lg font-black text-emerald-900">₹{calculatedInr} INR</div>
                        <div className="text-[10px] text-emerald-700">
                          (${depositAmountUsd.toFixed(2)} USD × ₹{walletForm.inrExchangeRate} custom exchange rate)
                        </div>
                      </div>
                      <div className="w-16 h-16 bg-white border border-emerald-400 p-1 flex items-center justify-center shrink-0">
                        <QrCode className="w-12 h-12 text-emerald-800" />
                      </div>
                    </div>
                  </div>
                )}

                {/* Optional Custom Txn Hash or UPI UTR */}
                <div>
                  <label className="block text-[11px] text-[#555555] font-bold mb-1">
                    {selectedMethod === 'INDIA_UPI' ? 'UPI UTR / Bank Reference No.' : 'Blockchain Txn Hash (Optional / Auto-generated)'}
                  </label>
                  <input
                    type="text"
                    value={customHashUtr}
                    onChange={(e) => setCustomHashUtr(e.target.value)}
                    placeholder={selectedMethod === 'INDIA_UPI' ? 'e.g., UPI-UTR-99120489102' : 'e.g., 0xa89128...'}
                    className="w-full bg-gray-50 border border-gray-300 px-3 py-1.5 text-[#141414] font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              {depositCreateMsg && (
                <div className="p-2 bg-emerald-100 border border-emerald-400 text-emerald-900 text-xs font-bold">
                  {depositCreateMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isCreatingDeposit}
                className="w-full bg-[#141414] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase py-2.5 px-4 border-2 border-[#141414] shadow-sm flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                {isCreatingDeposit ? <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" /> : <Send className="w-4 h-4 text-amber-400" />}
                <span>Create Customer Deposit Record in Database</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Customer Transition Records Database Table & Google Drive Sync */}
      <div className="bg-[#E4E3E0] border-2 border-[#141414] p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-[#141414] pb-4 mb-6">
          <div>
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-indigo-700" />
              <h3 className="font-mono text-base font-black uppercase text-[#141414]">
                Database Customer Deposit Transition Ledger
              </h3>
            </div>
            <p className="text-xs font-mono text-[#555555] mt-0.5">
              All transition records stored in database and auto-exported to Google Sheet in Google Drive.
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {exportMsg && (
              <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-1">
                {exportMsg}
              </span>
            )}

            <button
              onClick={handleExportSheetsClick}
              disabled={isExportingSheets}
              className="bg-[#141414] hover:bg-[#262626] text-white font-mono text-xs font-bold uppercase px-3.5 py-2 border-2 border-[#141414] shadow-sm flex items-center space-x-2 cursor-pointer disabled:opacity-50"
            >
              {isExportingSheets ? <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-400" /> : <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />}
              <span>Export All to Google Drive Sheet</span>
            </button>
          </div>
        </div>

        {/* Database Table */}
        <div className="overflow-x-auto border-2 border-[#141414] bg-white">
          <table className="w-full text-left border-collapse font-mono text-xs">
            <thead>
              <tr className="bg-[#141414] text-white border-b-2 border-[#141414] text-[11px] uppercase">
                <th className="p-3 border-r border-[#333333]">Deposit ID</th>
                <th className="p-3 border-r border-[#333333]">Customer / Email</th>
                <th className="p-3 border-r border-[#333333]">Method & Target Wallet</th>
                <th className="p-3 border-r border-[#333333]">Amount (USD / INR)</th>
                <th className="p-3 border-r border-[#333333]">Txn Hash / UPI UTR</th>
                <th className="p-3 border-r border-[#333333]">Status</th>
                <th className="p-3 border-r border-[#333333]">API Auto-Detect Response</th>
                <th className="p-3 border-r border-[#333333]">Drive Sheet</th>
                <th className="p-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y border-t border-[#141414]">
              {deposits.map((dep) => (
                <tr key={dep.id} className="hover:bg-amber-50/60 transition-colors">
                  {/* Deposit ID */}
                  <td className="p-3 font-bold border-r border-[#E4E3E0] text-[#141414] whitespace-nowrap">
                    <div>{dep.id}</div>
                    <span className="text-[10px] text-[#666666] font-normal block">{dep.createdAt}</span>
                    {dep.itemProductCode && (
                      <span className="text-[9px] bg-purple-100 text-purple-800 border border-purple-300 font-bold px-1 py-0.2 mt-0.5 inline-block">
                        Item: {dep.itemProductCode}
                      </span>
                    )}
                  </td>

                  {/* Customer */}
                  <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                    <strong className="text-[#141414] block">{dep.customerTelegramUser}</strong>
                    <span className="text-[10px] text-[#666666]">{dep.customerEmail}</span>
                  </td>

                  {/* Method & Target Wallet */}
                  <td className="p-3 border-r border-[#E4E3E0]">
                    <span
                      className={`inline-block text-[10px] font-bold px-1.5 py-0.5 border uppercase mb-1 ${
                        dep.paymentMethod === 'INDIA_UPI'
                          ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                          : dep.paymentMethod === 'USDT_TRC20'
                          ? 'bg-cyan-100 text-cyan-900 border-cyan-400'
                          : 'bg-amber-100 text-amber-900 border-amber-400'
                      }`}
                    >
                      {dep.paymentMethod}
                    </span>
                    <div className="text-[10px] text-[#555555] font-mono truncate max-w-[140px]" title={dep.destinationWalletAddress}>
                      {dep.destinationWalletAddress}
                    </div>
                  </td>

                  {/* Amount USD / INR */}
                  <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                    <div className="font-bold text-[#141414]">${dep.amountUsd.toFixed(2)} USD</div>
                    {dep.amountInr ? (
                      <div className="text-[11px] font-bold text-emerald-700">₹{dep.amountInr.toLocaleString('en-IN')} INR</div>
                    ) : (
                      <div className="text-[10px] text-[#777777]">₹{(dep.amountUsd * (wallets.inrExchangeRate || 89.5)).toFixed(2)} INR</div>
                    )}
                  </td>

                  {/* Txn Hash / UTR */}
                  <td className="p-3 border-r border-[#E4E3E0] text-[10px] font-mono break-all max-w-[150px]">
                    <span className="text-[#333333] font-bold">{dep.txnHashOrUtr}</span>
                  </td>

                  {/* Status */}
                  <td className="p-3 border-r border-[#E4E3E0] whitespace-nowrap">
                    {dep.status === 'AUTO_DETECTED_CONFIRMED' ? (
                      <span className="bg-emerald-100 text-emerald-900 border border-emerald-400 text-[10px] font-bold px-2 py-0.5 flex items-center space-x-1 w-fit">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>AUTO CONFIRMED</span>
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-900 border border-amber-400 text-[10px] font-bold px-2 py-0.5 flex items-center space-x-1 w-fit">
                        <Clock className="w-3 h-3 text-amber-600 animate-spin" />
                        <span>PENDING API</span>
                      </span>
                    )}
                  </td>

                  {/* API Detection Response */}
                  <td className="p-3 border-r border-[#E4E3E0] text-[10px] text-[#444444] max-w-[200px]">
                    <div className="p-1.5 bg-gray-50 border border-gray-200 font-mono text-[10px] leading-tight break-words">
                      {dep.apiDetectionResponse || 'No callback response recorded yet.'}
                    </div>
                  </td>

                  {/* Google Drive Sheet status */}
                  <td className="p-3 border-r border-[#E4E3E0] text-center whitespace-nowrap">
                    {dep.syncedToGoogleSheet ? (
                      <span className="bg-emerald-50 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-1.5 py-0.5 flex items-center justify-center space-x-1">
                        <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                        <span>Synced (R#{dep.googleSheetRowIndex || 2})</span>
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-400 italic">Not Synced</span>
                    )}
                  </td>

                  {/* Action */}
                  <td className="p-3 text-center whitespace-nowrap">
                    {dep.status === 'PENDING' ? (
                      <button
                        onClick={() => handleAutoDetectClick(dep.id)}
                        disabled={autoDetectingId === dep.id}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-[10px] font-bold uppercase px-2.5 py-1 border border-emerald-800 shadow-sm flex items-center space-x-1 cursor-pointer disabled:opacity-50 mx-auto"
                      >
                        {autoDetectingId === dep.id ? (
                          <RefreshCw className="w-3 h-3 animate-spin" />
                        ) : (
                          <Zap className="w-3 h-3 text-amber-300" />
                        )}
                        <span>Trigger Auto Detect</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-emerald-700 font-bold uppercase flex items-center justify-center space-x-1">
                        <Check className="w-3.5 h-3.5" />
                        <span>Verified</span>
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
