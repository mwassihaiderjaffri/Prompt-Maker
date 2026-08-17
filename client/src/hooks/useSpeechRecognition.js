import { useState, useEffect, useRef, useCallback } from 'react';

const LANGUAGE_CODE_MAP = {
  Urdu: 'ur-PK',
  English: 'en-US',
  'Hinglish-Hindi': 'hi-IN',
  'Roman Urdu': 'ur-PK',
};

/**
 * Deduplicates incoming text against existing text by checking trailing word n-gram overlaps.
 * Handles exact duplicates, prefix repeats (e.g. "hello" followed by "hello how are you"),
 * and overlapping word sequences from mobile SpeechRecognition streams.
 */
function deduplicateAndAppend(existingText, incomingChunk) {
  const cleanIncoming = incomingChunk ? incomingChunk.trim() : '';
  if (!cleanIncoming) return existingText || '';
  if (!existingText || !existingText.trim()) return cleanIncoming;

  const existingStr = existingText.trim();

  // If existing text already ends with exact incoming chunk or incoming chunk matches existing exactly
  if (existingStr.endsWith(cleanIncoming) || existingStr.toLowerCase().endsWith(cleanIncoming.toLowerCase())) {
    return existingStr;
  }

  // Check if existing text is a prefix of incoming chunk (common in STT interim -> final conversion)
  if (cleanIncoming.toLowerCase().startsWith(existingStr.toLowerCase())) {
    return cleanIncoming;
  }

  const existingWords = existingStr.split(/\s+/);
  const incomingWords = cleanIncoming.split(/\s+/);

  // Determine maximum overlapping word window size
  const maxOverlap = Math.min(existingWords.length, incomingWords.length, 10);
  let overlapSize = 0;

  for (let len = maxOverlap; len >= 1; len--) {
    const existingSuffix = existingWords.slice(-len).join(' ').toLowerCase();
    const incomingPrefix = incomingWords.slice(0, len).join(' ').toLowerCase();
    if (existingSuffix === incomingPrefix) {
      overlapSize = len;
      break;
    }
  }

  if (overlapSize > 0) {
    const nonOverlapping = incomingWords.slice(overlapSize).join(' ');
    if (!nonOverlapping.trim()) {
      return existingStr; // Entire chunk was duplicate
    }
    return `${existingStr} ${nonOverlapping.trim()}`;
  }

  return `${existingStr} ${cleanIncoming}`;
}

export function useSpeechRecognition({ selectedLanguage = 'Urdu', onTranscriptUpdate } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState(null);
  const [isSupported, setIsSupported] = useState(true);

  const recognitionRef = useRef(null);
  const userIntentListeningRef = useRef(false);
  const debounceTimerRef = useRef(null);
  const accumulatedTranscriptRef = useRef('');
  const restartTimeoutRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
    }
  }, []);

  // Update ref when transcript changes from external actions (like clear or manual edits)
  const updateTranscriptState = useCallback((newText) => {
    accumulatedTranscriptRef.current = newText;
    setTranscript(newText);
    if (onTranscriptUpdate) {
      onTranscriptUpdate(newText);
    }
  }, [onTranscriptUpdate]);

  const initializeRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = LANGUAGE_CODE_MAP[selectedLanguage] || 'ur-PK';

    recognition.onstart = () => {
      setIsListening(true);
      setError(null);
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalChunks = [];

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          if (text && text.trim()) {
            finalChunks.push(text.trim());
          }
        } else {
          interimTranscript += text;
        }
      }

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Debounce transcript update ~500ms after last result event
      debounceTimerRef.current = setTimeout(() => {
        let currentBase = accumulatedTranscriptRef.current;

        // Process final chunks with n-gram de-duplication
        if (finalChunks.length > 0) {
          for (const chunk of finalChunks) {
            currentBase = deduplicateAndAppend(currentBase, chunk);
          }
          updateTranscriptState(currentBase);
        } else if (interimTranscript && interimTranscript.trim()) {
          // Display interim text appended cleanly without duplicating base
          const preview = deduplicateAndAppend(currentBase, interimTranscript.trim());
          setTranscript(preview);
        }
      }, 500);
    };

    recognition.onerror = (event) => {
      console.warn('Speech recognition error:', event.error);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        userIntentListeningRef.current = false;
        setIsListening(false);
        setError('Microphone permission denied. Please allow microphone access in your browser settings.');
      } else if (event.error === 'no-speech' || event.error === 'network' || event.error === 'aborted') {
        // Silently handle transient errors when user still intends to listen
        if (userIntentListeningRef.current) {
          try {
            recognition.stop();
          } catch (_) {}
        }
      } else {
        setError(`Speech recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      // Auto-restart recognition silently if user intends to continue listening
      if (userIntentListeningRef.current) {
        if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = setTimeout(() => {
          if (userIntentListeningRef.current) {
            try {
              const newInstance = initializeRecognition();
              if (newInstance) {
                recognitionRef.current = newInstance;
                newInstance.start();
              }
            } catch (e) {
              console.warn('Auto-restart recognition failed:', e);
              setIsListening(false);
            }
          }
        }, 200);
      } else {
        setIsListening(false);
      }
    };

    return recognition;
  }, [selectedLanguage, updateTranscriptState]);

  const startListening = useCallback(() => {
    setError(null);
    userIntentListeningRef.current = true;
    const recognition = initializeRecognition();
    if (!recognition) {
      setError('Web Speech API is not supported in this browser. Please type your idea instead.');
      return;
    }
    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err) {
      console.error('Failed to start recognition:', err);
      setError('Could not start microphone session.');
    }
  }, [initializeRecognition]);

  const stopListening = useCallback(() => {
    userIntentListeningRef.current = false;
    if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Error stopping recognition:', err);
      }
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    accumulatedTranscriptRef.current = '';
    setTranscript('');
    if (onTranscriptUpdate) onTranscriptUpdate('');
  }, [onTranscriptUpdate]);

  return {
    isSupported,
    isListening,
    transcript,
    setTranscript: updateTranscriptState,
    error,
    startListening,
    stopListening,
    resetTranscript,
  };
}

