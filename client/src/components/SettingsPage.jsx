import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { useRouter } from '../context/RouterContext';
import { Settings, Moon, Sun, Shield, ArrowLeft, ExternalLink, Lock } from 'lucide-react';

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { navigate } = useRouter();

  return (
    <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 max-w-4xl mx-auto w-full space-y-6">
      {/* Top Header Card */}
      <div className="flex items-center justify-between p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage your preferences, appearance, and privacy policy.
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Main Tool
        </button>
      </div>

      {/* Section 1: Appearance */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          {theme === 'dark' ? <Moon className="w-5 h-5 text-amber-400" /> : <Sun className="w-5 h-5 text-indigo-600" />}
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Appearance</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize the look and feel of Jaffri Prompter across all pages.
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Theme Preference</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Currently active: <span className="font-bold capitalize text-indigo-600 dark:text-indigo-400">{theme} Mode</span>
            </p>
          </div>

          <button
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-700 transition-all cursor-pointer shadow-sm"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-600" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Section 2: Privacy & Data Security */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Shield className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Privacy & Data Security</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Review how your spoken ideas, history, and credentials are handled.
            </p>
          </div>
        </div>

        <div className="space-y-4 text-xs text-slate-600 dark:text-slate-300">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-start gap-3">
            <Lock className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 text-xs mb-1">
                Zero-Leak Server-Side AI Execution
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                All Gemini and OpenAI API keys are securely stored server-side. No keys or secret credentials ever reach client browsers.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Official Privacy Policy</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Read the full data retention, storage, and confidentiality documentation.
              </p>
            </div>

            <button
              onClick={() => navigate('/privacy')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 transition-all cursor-pointer"
            >
              <span>View Privacy Policy</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
