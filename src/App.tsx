/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useState } from 'react';
import { ArrowRight, CheckCircle2, Printer, RotateCcw } from 'lucide-react';
import BkashCheckoutPage, {
  CheckoutActionType,
  CheckoutConfirmPayload,
} from './components/BkashCheckoutPage';

type Step = 'form' | 'checkout' | 'success';

interface PaymentRecord {
  customerName: string;
  amount: number;
  trxId: string;
  actionType: CheckoutActionType;
  walletNumber: string;
  referenceId: string;
  timestamp: string;
  language: 'bn' | 'en';
}

const ACTION_LABELS_BN: Record<CheckoutActionType, string> = {
  send_money: 'সেন্ড মানি',
  mobile_recharge: 'মোবাইল রিচার্জ',
  cash_out: 'ক্যাশ আউট',
  payment: 'পেমেন্ট',
};

const ACTION_LABELS_EN: Record<CheckoutActionType, string> = {
  send_money: 'Send Money',
  mobile_recharge: 'Mobile Recharge',
  cash_out: 'Cash Out',
  payment: 'Payment',
};

function generateReferenceId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = 'DP-';
  for (let i = 0; i < 8; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
}

function formatBDT(amount: number): string {
  return new Intl.NumberFormat('en-BD', {
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function App() {
  const [step, setStep] = useState<Step>('form');
  const [customerName, setCustomerName] = useState('');
  const [amountInput, setAmountInput] = useState('500');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentRecord | null>(null);

  const parsedAmount = Number(amountInput);

  const handleProceed = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = customerName.trim();

    if (!trimmedName) {
      setError('Please enter your customer name.');
      return;
    }

    if (!amountInput.trim() || Number.isNaN(parsedAmount) || parsedAmount <= 0) {
      setError('Please enter a valid payment amount greater than 0.');
      return;
    }

    setError(null);
    setStep('checkout');
  };

  const handleCheckoutConfirm = (payload: CheckoutConfirmPayload) => {
    setReceipt({
      customerName: customerName.trim(),
      amount: parsedAmount,
      trxId: payload.trxId,
      actionType: payload.actionType,
      walletNumber: payload.walletNumber,
      referenceId: generateReferenceId(),
      timestamp: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      language: payload.language,
    });
    setStep('success');
  };

  const handleReset = () => {
    setCustomerName('');
    setAmountInput('500');
    setError(null);
    setReceipt(null);
    setStep('form');
  };

  // Step 2: Exact matte bKash Deposit checkout view
  if (step === 'checkout') {
    return (
      <BkashCheckoutPage
        customerName={customerName.trim()}
        amount={parsedAmount}
        onCancel={() => setStep('form')}
        onConfirm={handleCheckoutConfirm}
      />
    );
  }

  // Step 3: Matte Confirmation Receipt
  if (step === 'success' && receipt) {
    const isBn = receipt.language === 'bn';
    const actionLabel = isBn
      ? ACTION_LABELS_BN[receipt.actionType]
      : ACTION_LABELS_EN[receipt.actionType];

    return (
      <div
        className="step-enter min-h-screen w-full bg-[#eef1f0] flex flex-col items-center justify-center px-5 py-10"
        style={{ fontFamily: isBn ? 'var(--font-bn)' : 'var(--font-sans)' }}
      >
        <section className="print-card w-full max-w-[420px] bg-white rounded-[12px] overflow-hidden border border-[#d6ddd9]">
          <div className="bg-[#067c46] px-6 py-5 text-white text-center">
            <CheckCircle2 className="w-11 h-11 mx-auto mb-2 stroke-[2]" aria-hidden="true" />
            <h1 className="text-[21px] font-bold">
              {isBn ? 'পেমেন্ট সফল হয়েছে (ডেমো)' : 'Payment Submitted (Demo)'}
            </h1>
            <p className="mt-1 text-[26px] font-bold tabular-nums">
              BDT {formatBDT(receipt.amount)}
            </p>
          </div>

          <div className="px-6 py-6 space-y-5">
            <dl className="space-y-3 text-[14.5px]">
              <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#edf0ee]">
                <dt className="text-[#5c6570]">{isBn ? 'নাম' : 'Customer Name'}</dt>
                <dd className="font-semibold text-[#14171a] text-right truncate">
                  {receipt.customerName}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#edf0ee]">
                <dt className="text-[#5c6570]">{isBn ? 'মাধ্যম' : 'Method'}</dt>
                <dd className="font-semibold text-[#14171a]">
                  {isBn ? 'বিকাশ Deposit' : 'bKash Deposit'} · {actionLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#edf0ee]">
                <dt className="text-[#5c6570]">{isBn ? 'ওয়ালেট নাম্বার' : 'Wallet No'}</dt>
                <dd className="font-mono text-[13.5px] font-medium text-[#14171a] tabular-nums">
                  {receipt.walletNumber}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#edf0ee]">
                <dt className="text-[#5c6570]">TrxID</dt>
                <dd className="font-mono text-[14px] font-semibold text-[#c54735] tabular-nums">
                  {receipt.trxId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 pb-2.5 border-b border-[#edf0ee]">
                <dt className="text-[#5c6570]">{isBn ? 'রেফারেন্স' : 'Reference ID'}</dt>
                <dd className="font-mono text-[13px] font-medium text-[#374151] tabular-nums">
                  {receipt.referenceId}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#5c6570]">{isBn ? 'সময়' : 'Date & Time'}</dt>
                <dd className="font-medium text-[#374151] text-right">{receipt.timestamp}</dd>
              </div>
            </dl>

            <div className="no-print space-y-2.5 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="w-full h-[50px] rounded-[10px] bg-[#067c46] hover:bg-[#05693b] active:scale-[0.99] text-white text-[15.5px] font-semibold flex items-center justify-center gap-2 transition-all duration-100 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>{isBn ? 'নতুন পেমেন্ট করুন' : 'Make Another Payment'}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full h-[44px] rounded-[10px] border border-[#222222] bg-white hover:bg-[#f5f6f7] text-[#111111] text-[14.5px] font-medium flex items-center justify-center gap-1.5 transition-colors duration-100 cursor-pointer"
              >
                <Printer className="w-4 h-4" aria-hidden="true" />
                <span>{isBn ? 'রসিদ প্রিন্ট করুন' : 'Print Receipt'}</span>
              </button>
            </div>
          </div>
        </section>

        <footer className="mt-5 text-center text-[13px] text-[#6b7280]">
          Powered by demo page Payment Gateway
        </footer>
      </div>
    );
  }

  // Step 1: Demo Page Form (matching first screenshot)
  return (
    <main className="min-h-screen w-full bg-[#f3f6fa] flex flex-col items-center justify-center px-5 py-10">
      <div className="w-full max-w-[420px]">
        <section
          aria-label="Demo payment gateway"
          className="print-card w-full bg-white rounded-[28px] px-7 sm:px-9 py-10 sm:py-11 shadow-[0_14px_45px_-12px_rgba(15,23,42,0.09)]"
        >
          <div className="text-center mb-8">
            <h1 className="text-[32px] sm:text-[36px] leading-tight font-extrabold tracking-[0.02em] text-[#145ce0] uppercase">
              demo page
            </h1>
            <p className="mt-2.5 text-[15px] font-medium text-[#64748b]">
              Secure Payment Gateway Demo
            </p>
          </div>

          <form onSubmit={handleProceed} noValidate className="step-enter space-y-6">
            <div>
              <label
                htmlFor="customer-name"
                className="block text-[15px] font-bold text-[#1e293b] mb-2.5"
              >
                Customer Name
              </label>
              <input
                id="customer-name"
                name="customerName"
                type="text"
                autoComplete="name"
                value={customerName}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Enter your name"
                className="w-full h-[52px] rounded-xl border border-[#d6dde6] bg-white px-4 text-[16px] text-[#0f172a] placeholder:text-[#7c8798] outline-none transition-colors duration-150 focus:border-[#145ce0] focus:ring-2 focus:ring-[#145ce0]/15"
              />
            </div>

            <div>
              <label
                htmlFor="payment-amount"
                className="block text-[15px] font-bold text-[#1e293b] mb-2.5"
              >
                Payment Amount (BDT)
              </label>
              <input
                id="payment-amount"
                name="paymentAmount"
                type="number"
                min="1"
                step="any"
                inputMode="decimal"
                value={amountInput}
                onChange={(e) => {
                  setAmountInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="500"
                className="w-full h-[52px] rounded-xl border border-[#d6dde6] bg-white px-4 text-[16px] text-[#0f172a] placeholder:text-[#7c8798] tabular-nums outline-none transition-colors duration-150 focus:border-[#145ce0] focus:ring-2 focus:ring-[#145ce0]/15"
              />
            </div>

            {error && (
              <p role="alert" className="text-[13.5px] font-medium text-[#b91c1c]">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-[54px] mt-1 rounded-xl bg-[#0d58d8] hover:bg-[#0a4bc0] active:scale-[0.99] text-white text-[16px] font-bold tracking-[0.005em] flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0d58d8]"
            >
              <span>Proceed to Payment</span>
              <ArrowRight className="w-[18px] h-[18px] stroke-[2.5]" aria-hidden="true" />
            </button>
          </form>
        </section>

        <footer className="mt-7 text-center">
          <p className="text-[13.5px] font-medium text-[#7c8798]">
            Powered by demo page Payment Gateway
          </p>
        </footer>
      </div>
    </main>
  );
}
