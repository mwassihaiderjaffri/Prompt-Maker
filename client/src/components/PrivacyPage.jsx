import React from 'react';
import { useRouter } from '../context/RouterContext';
import { ShieldCheck, ArrowLeft } from 'lucide-react';

export function PrivacyPage() {
  const { navigate } = useRouter();

  return (
    <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 max-w-4xl mx-auto w-full space-y-6">
      {/* Top Navigation */}
      <div className="flex items-center justify-between p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Privacy Policy</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Jaffri Prompter — Data Protection & Privacy Guidelines
            </p>
          </div>
        </div>

        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      {/* Policy Content Card */}
      <div className="p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm space-y-6 text-slate-800 dark:text-slate-200 leading-relaxed text-sm">
        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">1</span>
            Information We Collect
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            We collect the information you provide when using the app, such as the spoken or typed prompts you create. We also log activity events (such as prompt creation, edits, and deletions) for auditing, history tracking, and service improvement.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">2</span>
            How We Use Your Information
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            Your information is used to provide and personalize the service, maintain conversion history, and give administrators oversight capabilities to inspect system performance. We do not sell your data to third parties.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">3</span>
            Authentication & Passwords
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            Admin passwords are stored strictly as one-way cryptographic bcrypt hashes. Neither administrators nor external tools can view plain-text passwords.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">4</span>
            Data Visibility & Roles
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            Your generated prompts and conversion activity are stored locally in the database and are accessible to administrators of this application for maintenance and oversight.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">5</span>
            Data Retention & Deletion
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            You can delete individual prompt entries or clear your full history at any time directly through the sidebar or admin interface. Full data purging can also be triggered directly in the database.
          </p>
        </section>

        <section className="space-y-2">
          <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs flex items-center justify-center font-bold">6</span>
            Contact
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-300 pl-8">
            For any privacy-related questions or data management requests, contact an administrator of this application.
          </p>
        </section>
      </div>
    </main>
  );
}
