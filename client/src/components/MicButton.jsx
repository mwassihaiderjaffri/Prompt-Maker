import React from 'react';
import { Mic, Play, Square, Radio } from 'lucide-react';

export function MicButton({ isListening, onStart, onStop, disabled }) {
  return (
    <div className="flex flex-col items-center justify-center my-6">
      {/* Central Pulsing Mic Icon */}
      <button
        type="button"
        onClick={isListening ? onStop : onStart}
        disabled={disabled}
        className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-300 transform active:scale-95 shadow-xl ${
          isListening
            ? 'bg-gradient-to-r from-red-500 to-rose-600 text-white animate-pulse-mic ring-4 ring-red-400/40'
            : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 text-white hover:shadow-indigo-500/30 hover:scale-105 ring-4 ring-indigo-500/20'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        aria-label={isListening ? 'Stop recording' : 'Start recording'}
      >
        {isListening ? (
          <Radio className="w-10 h-10 animate-pulse text-white" />
        ) : (
          <Mic className="w-10 h-10 text-white" />
        )}
      </button>

      {/* Explicit Start & Stop Controls Row */}
      <div className="mt-4 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={onStart}
          disabled={disabled || isListening}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
            isListening
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              : 'bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer active:scale-95'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Start Recording</span>
        </button>

        <button
          type="button"
          onClick={onStop}
          disabled={disabled || !isListening}
          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
            !isListening
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
              : 'bg-red-600 hover:bg-red-700 text-white cursor-pointer active:scale-95 animate-pulse'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <Square className="w-3.5 h-3.5 fill-current" />
          <span>Stop & Finalize</span>
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2">
        <span
          className={`inline-block w-2.5 h-2.5 rounded-full ${
            isListening ? 'bg-red-500 animate-ping' : 'bg-slate-400 dark:bg-slate-600'
          }`}
        ></span>
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
          {isListening ? 'Listening live... Click Stop when finished' : 'Press Start or Mic to begin speaking'}
        </span>
      </div>
    </div>
  );
}
