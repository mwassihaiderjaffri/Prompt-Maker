import React, { useState } from 'react';
import { X, Sparkles, Check, Zap, Shield, Crown, ArrowRight } from 'lucide-react';
import { getApiUrl } from '../config';

export function UpsellModal({ isOpen, onClose, sessionId, onUpgraded }) {
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      const res = await fetch(getApiUrl('/api/session/upgrade'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccessMsg('Session Upgraded to Jaffri Prompter Pro Unlimited!');
        setTimeout(() => {
          if (onUpgraded) onUpgraded();
          onClose();
        }, 1500);
      } else {
        alert(data.error || 'Upgrade failed');
      }
    } catch (err) {
      alert('Upgrade error: ' + err.message);
    } finally {
      setIsUpgrading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative overflow-hidden space-y-6">
        {/* Background Decorative Accent */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/20">
            <Crown className="w-7 h-7" />
          </div>
          <span className="px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800 text-[11px] font-extrabold text-amber-700 dark:text-amber-300 uppercase tracking-wider">
            Free Session Limit Reached (15/15)
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            Upgrade to Jaffri Prompter Pro
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Unlock unlimited AI prompt engineering, conversational context windowing, and priority model execution.
          </p>
        </div>

        {successMsg && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs text-center font-bold">
            {successMsg}
          </div>
        )}

        {/* Features Comparison */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200 dark:border-slate-800">
            <span>Pro Features</span>
            <span className="text-indigo-600 dark:text-indigo-400">Included</span>
          </div>

          <div className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" />
              </div>
              <span><strong>Unlimited Prompts</strong> (No 15-prompt session cap)</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" />
              </div>
              <span><strong>Smart Token Classifier</strong> (Dynamic minimal prompting)</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" />
              </div>
              <span><strong>Full Session Context Windowing</strong> (Remembers history turns)</span>
            </div>

            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-3 h-3" />
              </div>
              <span><strong>Priority Dual Fallback</strong> (Gemini 2.5 & GPT-4o Mini)</span>
            </div>
          </div>
        </div>

        {/* Pricing & Upgrade Button */}
        <div className="space-y-3">
          <div className="flex items-center justify-between p-4 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Pro Lifetime Access
              </p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                $49 <span className="text-xs font-normal text-slate-500 dark:text-slate-400">one-time</span>
              </p>
            </div>
            <Zap className="w-8 h-8 text-amber-500 fill-amber-400" />
          </div>

          <button
            type="button"
            onClick={handleUpgrade}
            disabled={isUpgrading}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-amber-500 via-indigo-600 to-purple-600 hover:opacity-95 transition-all shadow-lg shadow-indigo-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isUpgrading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <Crown className="w-4 h-4" />
                <span>Unlock Unlimited Pro Access</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
