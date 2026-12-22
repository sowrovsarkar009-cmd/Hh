/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useEffect, useState } from 'react';
import { Check, Loader2, ShoppingBag, X } from 'lucide-react';

export type CheckoutActionType = 'send_money' | 'mobile_recharge' | 'cash_out' | 'payment';

export interface CheckoutConfirmPayload {
  trxId: string;
  actionType: CheckoutActionType;
  walletNumber: string;
  language: 'bn' | 'en';
}

interface BkashCheckoutPageProps {
  customerName: string;
  amount: number;
  walletNumber?: string;
  onCancel: () => void;
  onConfirm: (payload: CheckoutConfirmPayload) => void;
}

const DEFAULT_WALLET_NUMBER = '01905302658';
const INITIAL_SECONDS = 7 * 60 + 55; // 07:55 starting countdown
const LOADER_DURATION_MS = 1500; // 1.5 seconds loading screen matching video

function formatAmount(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function BkashCheckoutPage({
  customerName,
  amount,
  walletNumber = DEFAULT_WALLET_NUMBER,
  onCancel,
  onConfirm,
}: BkashCheckoutPageProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [lang, setLang] = useState<'bn' | 'en'>('bn');
  const [trxId, setTrxId] = useState('');
  const [trxError, setTrxError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [activeAction, setActiveAction] = useState<CheckoutActionType>('send_money');
  const [secondsLeft, setSecondsLeft] = useState(INITIAL_SECONDS);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formattedAmount = formatAmount(amount);
  const isExpired = secondsLeft <= 0;

  // Show pre-checkout dark slate loader for 1.5s before revealing the page
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setIsLoading(false);
    }, LOADER_DURATION_MS);
    return () => window.clearTimeout(timerId);
  }, []);

  // Countdown starts once checkout page is visible
  useEffect(() => {
    if (isLoading) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [isLoading]);

  const copy =
    lang === 'bn'
      ? {
          headerSub: 'কম বা বেশি করবেন না সেন্ড মানি',
          cancel: 'বাতিল করুন',
          warningAmount: `আপনি যদি টাকার পরিমাণ পরিবর্তন করেন (BDT ${formattedAmount}), আপনি ক্রেডিট পেতে সক্ষম হবেন না।`,
          bannerLabel: 'বিকাশ Deposit',
          walletTitle: 'Wallet No*',
          walletSub: 'এই বিকাশ নাম্বারে শুধুমাত্র সেন্ড মানি গ্রহণ করা হয়',
          copiedToast: 'কপি হয়েছে',
          copyAria: 'ওয়ালেট নাম্বার কপি করুন',
          trxLabel: 'ক্যাশআউটের TrxID নাম্বারটি লিখুন',
          trxRequired: '(প্রয়োজন)',
          trxPlaceholder: 'TrxID অবশ্যই পূরণ করতে হবে!',
          trxErrorEmpty: 'অনুগ্রহ করে সঠিক TrxID নাম্বার লিখুন।',
          trxErrorShort: 'TrxID কমপক্ষে ৪ অক্ষরের হতে হবে।',
          confirm: 'নিশ্চিত',
          processing: 'যাচাই হচ্ছে...',
          actions: {
            send_money: 'সেন্ড মানি',
            mobile_recharge: 'মোবাইল রিচার্জ',
            cash_out: 'ক্যাশ আউট',
            payment: 'পেমেন্ট',
          },
          remaining: 'বাকি সময়',
          expiredText: 'সময় শেষ হয়েছে। অনুগ্রহ করে পুনরায় চেষ্টা করুন।',
          cautionTitle: 'সতর্কতাঃ',
          cautionLine1: 'লেনদেন আইডি সঠিকভাবে পূরণ করতে হবে, অন্যথায় স্কোর ব্যর্থ হবে!',
          cautionLine2:
            'অনুগ্রহ করে নিশ্চিত হয়ে নিন যে আপনি বিকাশ deposit ওয়ালেট নাম্বারে ক্যাশ আউট করছেন। এই নাম্বারের অন্য কোন ওয়ালেট থেকে ক্যাশ আউট করলে সেই টাকা পাওয়ার কোন সম্ভাবনা নাই',
        }
      : {
          headerSub: 'Do not send more or less, Send Money only',
          cancel: 'Cancel',
          warningAmount: `If you change the payment amount (BDT ${formattedAmount}), you will not be able to receive credit.`,
          bannerLabel: 'bKash Deposit',
          walletTitle: 'Wallet No*',
          walletSub: 'Only Send Money is accepted on this bKash number',
          copiedToast: 'Copied',
          copyAria: 'Copy wallet number',
          trxLabel: 'Enter Cashout TrxID number',
          trxRequired: '(Required)',
          trxPlaceholder: 'TrxID must be filled in!',
          trxErrorEmpty: 'Please enter a valid TrxID number.',
          trxErrorShort: 'TrxID must be at least 4 characters.',
          confirm: 'Confirm',
          processing: 'Verifying...',
          actions: {
            send_money: 'Send Money',
            mobile_recharge: 'Mobile Recharge',
            cash_out: 'Cash Out',
            payment: 'Payment',
          },
          remaining: 'Time remaining',
          expiredText: 'Session expired. Please start again.',
          cautionTitle: 'Caution:',
          cautionLine1: 'Transaction ID must be entered correctly, otherwise the order will fail!',
          cautionLine2:
            'Please make sure you are sending to the bKash deposit wallet number shown above. Funds sent from or to any other wallet number cannot be recovered.',
        };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(walletNumber);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = walletNumber;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (isExpired) return;

    const cleaned = trxId.trim();
    if (!cleaned) {
      setTrxError(copy.trxErrorEmpty);
      return;
    }
    if (cleaned.length < 4) {
      setTrxError(copy.trxErrorShort);
      return;
    }

    setTrxError(null);
    setIsSubmitting(true);
    window.setTimeout(() => {
      onConfirm({
        trxId: cleaned.toUpperCase(),
        actionType: activeAction,
        walletNumber,
        language: lang,
      });
    }, 350);
  };

  // Pre-checkout full-screen dark slate loader matching frame 00:00 of the video
  if (isLoading) {
    return (
      <div
        className="min-h-screen w-full bg-[#374657] flex justify-center"
        style={{ fontFamily: 'var(--font-bn)' }}
        role="status"
        aria-live="polite"
        aria-label={lang === 'bn' ? 'লোড হচ্ছে' : 'Loading'}
      >
        <div className="relative w-full max-w-[440px] min-h-screen bg-[#374657] flex flex-col">
          {/* Top-right Cancel pill + X button */}
          <div className="w-full px-4 pt-3.5 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-1.5 rounded-full bg-[#1f2933]/90 hover:bg-[#161e26] text-white text-[14px] font-medium leading-none transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              {copy.cancel}
            </button>
            <button
              type="button"
              onClick={onCancel}
              aria-label={copy.cancel}
              className="w-8 h-8 rounded-full bg-[#1f2933]/90 hover:bg-[#161e26] text-white flex items-center justify-center transition-colors duration-150 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4 stroke-[2.2]" aria-hidden="true" />
            </button>
          </div>

          {/* Center White Intersecting Orbital Arcs Spinner */}
          <div className="flex-1 flex items-center justify-center pb-12">
            <div className="loader-stage relative w-[68px] h-[68px]">
              <span className="loader-arc loader-arc-1" aria-hidden="true" />
              <span className="loader-arc loader-arc-2" aria-hidden="true" />
              <span className="loader-arc loader-arc-3" aria-hidden="true" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="step-enter min-h-screen w-full bg-[#ffffff] sm:bg-[#eef1f0] flex justify-center"
      style={{ fontFamily: 'var(--font-bn)' }}
    >
      <div className="w-full max-w-[440px] min-h-screen bg-[#ffffff] flex flex-col">
        {/* Top Matte Green Header Bar */}
        <header className="w-full bg-[#067c46] px-4 pt-3.5 pb-4 flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1 text-white">
            <h1 className="text-[24px] leading-[1.15] font-bold tracking-[-0.01em] tabular-nums">
              BDT {formattedAmount}
            </h1>
            <p className="mt-1 text-[14.5px] leading-[1.35] font-medium text-white/95">
              {copy.headerSub}
            </p>
          </div>

          <div className="flex flex-col items-end gap-2 shrink-0">
            <button
              type="button"
              onClick={onCancel}
              className="px-3.5 py-1.5 rounded-[4px] bg-[#163d2d] hover:bg-[#113124] active:scale-[0.98] text-white text-[14px] font-medium leading-none transition-colors duration-150 cursor-pointer whitespace-nowrap"
            >
              {copy.cancel}
            </button>

            <div
              className="flex items-center overflow-hidden rounded-[2px] border border-[#056338]"
              role="group"
              aria-label="Language switch"
            >
              <button
                type="button"
                onClick={() => setLang('en')}
                className={`px-2 py-0.5 text-[12px] font-bold leading-tight transition-colors duration-100 cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#ffffff] text-[#111827]'
                    : 'bg-[#bcc8c2] text-[#334155] hover:bg-[#d2dbd6]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang('bn')}
                className={`px-2 py-0.5 text-[12px] font-bold leading-tight transition-colors duration-100 cursor-pointer ${
                  lang === 'bn'
                    ? 'bg-[#ffffff] text-[#111827]'
                    : 'bg-[#bcc8c2] text-[#334155] hover:bg-[#d2dbd6]'
                }`}
              >
                বাং
              </button>
            </div>
          </div>
        </header>

        {/* Main Checkout Body */}
        <form onSubmit={handleSubmit} noValidate className="flex-1 px-7 pt-5 pb-8 flex flex-col">
          {/* Amount Warning Text (matte terracotta red) */}
          <p className="text-[#c65638] text-[18px] leading-[1.45] font-semibold">
            {copy.warningAmount}
          </p>

          {/* Matte Magenta Deposit Banner */}
          <div className="mt-3.5 w-full rounded-[5px] bg-[#cf1296] px-3.5 py-2.5 flex items-center gap-3.5">
            <div className="w-[62px] h-[62px] rounded-full bg-white overflow-hidden flex items-center justify-center shrink-0">
              <img
                src="/assets/aistudio/bKash_a3ac48c4.png"
                alt="bKash"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain scale-[1.04]"
              />
            </div>
            <span className="text-white text-[22px] font-bold leading-none tracking-[0.005em]">
              {copy.bannerLabel}
            </span>
          </div>

          {/* Wallet Number Block */}
          <div className="mt-3.5">
            <h2 className="text-[19px] font-bold text-[#14171a] leading-snug">
              {copy.walletTitle}
            </h2>
            <p className="mt-1 text-[16.5px] leading-[1.45] text-[#22262a] font-normal">
              {copy.walletSub}
            </p>

            {/* Flat Gray Copy Box */}
            <div className="mt-2.5 w-full min-h-[64px] rounded-[5px] bg-[#f1f2f3] pl-10 pr-4 py-2.5 flex items-center justify-between gap-3">
              <span className="text-[19px] font-medium text-[#1f2428] tabular-nums tracking-[0.02em]">
                {walletNumber}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                aria-label={copy.copyAria}
                title={copy.copyAria}
                className="flex items-center gap-1.5 text-[#0e7a48] hover:text-[#085c35] active:scale-95 transition-all duration-100 cursor-pointer px-1.5 py-1"
              >
                {copied ? (
                  <>
                    <Check className="w-6 h-6 stroke-[2.5]" aria-hidden="true" />
                    <span className="text-[12px] font-semibold whitespace-nowrap">
                      {copy.copiedToast}
                    </span>
                  </>
                ) : (
                  <svg
                    width="34"
                    height="36"
                    viewBox="0 0 32 34"
                    fill="none"
                    aria-hidden="true"
                  >
                    <rect
                      x="3"
                      y="3"
                      width="19"
                      height="22"
                      rx="2"
                      stroke="#0e7a48"
                      strokeWidth="2.2"
                      fill="#f1f2f3"
                    />
                    <rect
                      x="10"
                      y="9"
                      width="19"
                      height="22"
                      rx="2"
                      stroke="#0e7a48"
                      strokeWidth="2.2"
                      fill="#f1f2f3"
                    />
                    <line x1="14.5" y1="15" x2="24.5" y2="15" stroke="#0e7a48" strokeWidth="2.1" strokeLinecap="round" />
                    <line x1="14.5" y1="20" x2="24.5" y2="20" stroke="#0e7a48" strokeWidth="2.1" strokeLinecap="round" />
                    <line x1="14.5" y1="25" x2="21.5" y2="25" stroke="#0e7a48" strokeWidth="2.1" strokeLinecap="round" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* TrxID Input Section */}
          <div className="mt-4">
            <label
              htmlFor="trx-id-input"
              className="block text-[18px] leading-[1.4] font-bold text-[#14171a]"
            >
              {copy.trxLabel}{' '}
              <span className="block text-[#c54735] font-semibold">{copy.trxRequired}</span>
            </label>

            <input
              id="trx-id-input"
              name="trxId"
              type="text"
              autoComplete="off"
              spellCheck={false}
              disabled={isExpired}
              value={trxId}
              onChange={(e) => {
                setTrxId(e.target.value);
                if (trxError) setTrxError(null);
              }}
              placeholder={copy.trxPlaceholder}
              className="mt-4 w-full h-[58px] rounded-[5px] border-[1.6px] border-[#c43f35] bg-white px-4 text-[17px] text-[#111827] placeholder:text-[#6b7280] outline-none transition-colors duration-100 focus:border-[#a72f26] disabled:bg-[#f3f4f6] disabled:border-[#cbd5e1]"
            />

            {trxError && (
              <p role="alert" className="mt-1.5 text-[13.5px] font-medium text-[#b91c1c]">
                {trxError}
              </p>
            )}
            {isExpired && (
              <p role="alert" className="mt-1.5 text-[13.5px] font-semibold text-[#b91c1c]">
                {copy.expiredText}
              </p>
            )}
          </div>

          {/* Outlined Matte Confirm Button */}
          <button
            type="submit"
            disabled={isSubmitting || isExpired}
            className="mt-5 w-full h-[58px] rounded-[12px] border border-[#222222] bg-white hover:bg-[#f5f6f7] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed text-[#111111] text-[20px] font-medium flex items-center justify-center gap-2 transition-all duration-100 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin text-[#111111]" aria-hidden="true" />
                <span>{copy.processing}</span>
              </>
            ) : (
              <span>{copy.confirm}</span>
            )}
          </button>

          {/* 4 Payment Action Icon Tabs (Active tile pulses/zooms like video) */}
          <div className="mt-7 grid grid-cols-4 gap-2 text-center">
            {/* Send Money */}
            <button
              type="button"
              onClick={() => setActiveAction('send_money')}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div
                className={`w-[58px] h-[54px] rounded-[5px] flex items-center justify-center transition-colors duration-100 ${
                  activeAction === 'send_money'
                    ? 'tile-pulse-zoom border-[2px] border-[#d2564f] bg-[#fbf1f0]'
                    : 'border border-transparent bg-[#f7f7f7] group-hover:bg-[#f0f0f0]'
                }`}
              >
                <svg width="36" height="32" viewBox="0 0 38 32" fill="none" aria-hidden="true">
                  <path
                    d="M3 12H10M2 16H9M4 20H10"
                    stroke="#b57c80"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <circle cx="22" cy="16" r="10.5" fill="#e6d2d5" stroke="#c08088" strokeWidth="1.4" />
                  <text
                    x="22"
                    y="20.5"
                    textAnchor="middle"
                    fontSize="13"
                    fontWeight="700"
                    fill="#9e5a64"
                  >
                    ৳
                  </text>
                </svg>
              </div>
              <span
                className={`text-[12.5px] leading-tight whitespace-nowrap ${
                  activeAction === 'send_money'
                    ? 'font-bold text-[#1f2937]'
                    : 'font-medium text-[#4b5563]'
                }`}
              >
                {copy.actions.send_money}
              </span>
            </button>

            {/* Mobile Recharge */}
            <button
              type="button"
              onClick={() => setActiveAction('mobile_recharge')}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div
                className={`w-[58px] h-[54px] rounded-[5px] flex items-center justify-center transition-colors duration-100 ${
                  activeAction === 'mobile_recharge'
                    ? 'tile-pulse-zoom border-[2px] border-[#d2564f] bg-[#f4f7f4]'
                    : 'border border-transparent bg-[#f7f7f7] group-hover:bg-[#f0f0f0]'
                }`}
              >
                <div className="relative w-7 h-9 rounded-[4px] border-[2px] border-[#6d947b] bg-[#d6e4da] flex items-center justify-center">
                  <span className="text-[12px] font-bold text-[#3f644d] leading-none">৳</span>
                  <span className="absolute bottom-[2px] w-2 h-[1.5px] rounded-full bg-[#6d947b]" aria-hidden="true" />
                </div>
              </div>
              <span
                className={`text-[12.5px] leading-tight whitespace-nowrap ${
                  activeAction === 'mobile_recharge'
                    ? 'font-bold text-[#1f2937]'
                    : 'font-medium text-[#4b5563]'
                }`}
              >
                {copy.actions.mobile_recharge}
              </span>
            </button>

            {/* Cash Out */}
            <button
              type="button"
              onClick={() => setActiveAction('cash_out')}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div
                className={`w-[58px] h-[54px] rounded-[5px] flex items-center justify-center transition-colors duration-100 ${
                  activeAction === 'cash_out'
                    ? 'tile-pulse-zoom border-[2px] border-[#d2564f] bg-[#eef7f6]'
                    : 'border border-transparent bg-[#f7f7f7] group-hover:bg-[#f0f0f0]'
                }`}
              >
                <svg width="36" height="30" viewBox="0 0 38 30" fill="none" aria-hidden="true">
                  <rect
                    x="13"
                    y="4"
                    width="20"
                    height="12"
                    rx="1.5"
                    transform="rotate(-12 13 4)"
                    fill="#95ccc9"
                    stroke="#2a7b78"
                    strokeWidth="1.5"
                  />
                  <circle cx="23.5" cy="8.5" r="2.7" fill="#5da8a4" />
                  <path
                    d="M5 17C5 15 8 13.5 11.5 13.5H20C21.5 13.5 22 15.5 20.5 16.5L14 18.5H23C24.5 18.5 25 20.5 23.5 21.5L14 25C11 26 7 25 5 22.5V17Z"
                    fill="#78bfb8"
                    stroke="#2a7b78"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
              <span
                className={`text-[12.5px] leading-tight whitespace-nowrap ${
                  activeAction === 'cash_out'
                    ? 'font-bold text-[#1f2937]'
                    : 'font-medium text-[#4b5563]'
                }`}
              >
                {copy.actions.cash_out}
              </span>
            </button>

            {/* Payment */}
            <button
              type="button"
              onClick={() => setActiveAction('payment')}
              className="flex flex-col items-center gap-1.5 cursor-pointer group"
            >
              <div
                className={`w-[58px] h-[54px] rounded-[5px] flex items-center justify-center transition-colors duration-100 ${
                  activeAction === 'payment'
                    ? 'tile-pulse-zoom border-[2px] border-[#d2564f] bg-[#fbf3ec]'
                    : 'border border-transparent bg-[#f7f7f7] group-hover:bg-[#f0f0f0]'
                }`}
              >
                <div className="w-8 h-8 rounded-[4px] bg-[#fae3cf] flex items-center justify-center">
                  <ShoppingBag className="w-5 h-5 text-[#c88c5c] stroke-[1.8]" aria-hidden="true" />
                </div>
              </div>
              <span
                className={`text-[12.5px] leading-tight whitespace-nowrap ${
                  activeAction === 'payment'
                    ? 'font-bold text-[#1f2937]'
                    : 'font-medium text-[#4b5563]'
                }`}
              >
                {copy.actions.payment}
              </span>
            </button>
          </div>

          {/* Active Method Heading + Countdown */}
          <div className="mt-5 text-center">
            <p className="heading-pulse-zoom inline-block text-[24px] font-bold text-[#c95c3c] leading-tight">
              {copy.actions[activeAction]}
            </p>
            <p className="mt-1.5 text-[18px] font-medium text-[#4b5563] tabular-nums">
              {copy.remaining}{' '}
              <span className="font-semibold text-[#c95c3c]">{formatTimer(secondsLeft)}</span>
            </p>
          </div>

          {/* Caution Footer (up-down + zoom in/out pulse matching video) */}
          <div className="mt-6 space-y-1.5">
            <h3 className="text-[16px] font-bold text-[#14171a]">{copy.cautionTitle}</h3>
            <div className="warning-pulse-zoom px-0.5">
              <p className="text-[13.5px] leading-[1.42] font-semibold text-[#c85638]">
                {copy.cautionLine1}
              </p>
            </div>
            <p className="text-[13px] leading-[1.48] text-[#6b7280] font-normal">
              {copy.cautionLine2}
            </p>
          </div>

          {/* Subtle customer attribution at very bottom */}
          <p className="mt-6 pt-3 border-t border-[#f1f2f3] text-center text-[12px] text-[#94a3b8]">
            Demo Page · {customerName}
          </p>
        </form>
      </div>
    </div>
  );
}
