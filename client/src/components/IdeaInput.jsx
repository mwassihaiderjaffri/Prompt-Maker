import React from 'react';
import { Languages, Sparkles, AlertCircle, RotateCcw } from 'lucide-react';
import { MicButton } from './MicButton';

const LANGUAGES = [
  { id: 'Urdu', label: 'Urdu (اردو)' },
  { id: 'English', label: 'English' },
  { id: 'Hinglish-Hindi', label: 'Hinglish / Hindi' },
  { id: 'Roman Urdu', label: 'Roman Urdu' },
];

export function IdeaInput({
  transcript,
  setTranscript,
  selectedLanguage,
  setSelectedLanguage,
  isListening,
  startListening,
  stopListening,
  resetTranscript,
  isSupported,
  speechError,
  onGenerate,
  isGenerating,
}) {
  const handleClearText = () => {
    setTranscript('');
    if (resetTranscript) resetTranscript();
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-7 shadow-sm">
      {/* Header & Description */}
      <div className="text-center max-w-xl mx-auto mb-4">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Describe Your Idea
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Speak or type in Urdu, Roman Urdu, English, or Hinglish. Jaffri Prompter will transform it into a structured, professional English prompt.
        </p>
      </div>

      {/* Mic Button with Start & Stop controls */}
      <MicButton
        isListening={isListening}
        onStart={startListening}
        onStop={stopListening}
        disabled={!isSupported || isGenerating}
      />

      {/* Inline Speech Warning / Error */}
      {speechError && (
        <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{speechError}</span>
        </div>
      )}

      {!isSupported && (
        <div className="mb-4 p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-blue-800 dark:text-blue-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Speech recognition is not supported in this browser. You can type your idea directly in the box below.</span>
        </div>
      )}

      {/* Language Selector */}
      <div className="flex items-center justify-between gap-3 mb-3">
        <label htmlFor="language-select" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-indigo-500" />
          Spoken / Input Language
        </label>
        <select
          id="language-select"
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.id} value={lang.id}>
              {lang.label}
            </option>
          ))}
        </select>
      </div>

      {/* Textarea for Transcript / Manual Typing */}
      <div className="relative">
        <textarea
          rows={5}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Your raw spoken idea will appear here live... You can also type directly or edit this text anytime."
          className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm leading-relaxed transition-all resize-y"
        />

        {transcript && transcript.length > 0 && (
          <button
            type="button"
            onClick={handleClearText}
            className="absolute top-3 right-3 p-1.5 rounded-lg text-slate-500 dark:text-slate-300 hover:text-red-600 dark:hover:text-red-400 bg-white/90 dark:bg-slate-800/90 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-200 dark:border-slate-700 transition-all text-xs flex items-center gap-1 shadow-sm z-10 cursor-pointer"
            title="Clear prompt text field"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="font-semibold">Clear</span>
          </button>
        )}
      </div>

      {/* Submit Button */}
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={onGenerate}
          disabled={!transcript || !transcript.trim() || isGenerating}
          className="w-full sm:w-auto px-6 py-3 rounded-xl font-semibold text-sm text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:opacity-95 shadow-md shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Engineering Prompt...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              <span>Generate Prompt</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
