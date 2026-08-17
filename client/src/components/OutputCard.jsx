import React, { useState } from 'react';
import { Copy, Check, RefreshCw, Wand2, Edit3, Save, X, MessageSquareQuote, Sparkles } from 'lucide-react';

export function OutputCard({
  conversion,
  onRegenerate,
  onImprove,
  onSaveEdit,
  isGenerating,
  providerUsed,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState('');
  const [copied, setCopied] = useState(false);

  if (!conversion) return null;

  const currentOutput = conversion.edited_output || conversion.generated_output;

  const handleStartEdit = () => {
    setEditContent(currentOutput);
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditContent('');
  };

  const handleSaveEdit = async () => {
    await onSaveEdit(conversion.id, editContent);
    setIsEditing(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(currentOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6 mt-8">
      {/* "Your Idea" Raw Input Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <MessageSquareQuote className="w-4 h-4 text-indigo-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Your Idea ({conversion.language || 'Raw Transcript'})
          </h3>
        </div>
        <p className="text-slate-800 dark:text-slate-200 text-sm leading-relaxed whitespace-pre-wrap font-mono bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-800/80">
          {conversion.original_transcript}
        </p>
      </div>

      {/* "Generated Prompt" Output Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md transition-all">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Generated Prompt
            </h3>
            {conversion.edited_output && (
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900">
                Edited
              </span>
            )}
          </div>

          {providerUsed && (
            <span className="text-xs text-slate-400 dark:text-slate-500">
              Engineered via {providerUsed}
            </span>
          )}
        </div>

        {/* Content Display / Inline Edit Form */}
        {isEditing ? (
          <div className="space-y-4">
            <textarea
              rows={8}
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="w-full p-4 rounded-xl border border-indigo-400 dark:border-indigo-600 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={handleCancelEdit}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
              >
                <X className="w-4 h-4" />
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition-colors flex items-center gap-1.5 shadow-sm"
              >
                <Save className="w-4 h-4" />
                Save Changes
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="text-slate-800 dark:text-slate-100 text-sm leading-relaxed whitespace-pre-wrap font-sans bg-slate-50/70 dark:bg-slate-950/70 p-5 rounded-xl border border-slate-100 dark:border-slate-800/80 mb-5">
              {currentOutput}
            </div>

            {/* Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onRegenerate}
                  disabled={isGenerating}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  title="Re-run prompt generation"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>Regenerate</span>
                </button>

                <button
                  type="button"
                  onClick={onImprove}
                  disabled={isGenerating}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition-colors flex items-center gap-1.5 disabled:opacity-50"
                  title="Ask AI to refine current output further"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  <span>Improve</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="px-3.5 py-2 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5"
                  title="Edit prompt text manually"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
              </div>

              {/* Copy Button */}
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 text-xs font-semibold rounded-xl text-white bg-slate-900 dark:bg-slate-100 dark:text-slate-900 hover:opacity-90 transition-all flex items-center gap-1.5 shadow-sm"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Copy to Clipboard</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
