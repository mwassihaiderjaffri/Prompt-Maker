import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { IdeaInput } from './components/IdeaInput';
import { OutputCard } from './components/OutputCard';
import { HistorySidebar } from './components/HistorySidebar';
import { AdminDashboard } from './components/AdminDashboard';
import { SettingsPage } from './components/SettingsPage';
import { PrivacyPage } from './components/PrivacyPage';
import { UpsellModal } from './components/UpsellModal';
import { useSpeechRecognition } from './hooks/useSpeechRecognition';
import { useRouter } from './context/RouterContext';
import { useAuth } from './context/AuthContext';
import { getApiUrl, safeParseJson } from './config';
import { PanelLeft, AlertCircle, ShieldAlert, Crown, Zap } from 'lucide-react';

export default function App() {
  const { currentPath, navigate } = useRouter();
  const { user, token } = useAuth();

  // Session ID & Session Stats for 15-prompt cap
  const [sessionId] = useState(() => {
    let saved = localStorage.getItem('jaffri_session_id');
    if (!saved) {
      saved = 'sess_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
      localStorage.setItem('jaffri_session_id', saved);
    }
    return saved;
  });

  const [sessionStats, setSessionStats] = useState({
    promptCount: 0,
    maxLimit: 15,
    isUnlimited: false,
  });

  const [upsellModalOpen, setUpsellModalOpen] = useState(false);

  const [selectedLanguage, setSelectedLanguage] = useState('Urdu');
  const [transcript, setTranscript] = useState('');
  const [activeConversion, setActiveConversion] = useState(null);

  const [history, setHistory] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [genError, setGenError] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Web Speech Recognition Hook
  const {
    isSupported,
    isListening,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useSpeechRecognition({
    selectedLanguage,
    onTranscriptUpdate: (newText) => {
      setTranscript(newText);
    },
  });

  // Fetch conversion history from server
  const fetchHistory = async () => {
    try {
      const res = await fetch(getApiUrl('/api/history'));
      if (res.ok) {
        const data = await safeParseJson(res);
        setHistory(data);
      }
    } catch (err) {
      console.warn('Failed to load history:', err);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const runGenerate = async (overrideText, actionType) => {
    const textToSubmit = overrideText || transcript;
    if (!textToSubmit || !textToSubmit.trim()) return;

    setIsGenerating(true);
    setGenError('');

    try {
      const headers = {
        'Content-Type': 'application/json',
        'x-session-id': sessionId,
      };

      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(getApiUrl('/api/generate-prompt'), {
        method: 'POST',
        headers,
        body: JSON.stringify({
          transcript: textToSubmit.trim(),
          language: selectedLanguage,
          action: actionType,
          userId: user?.id,
          sessionId,
        }),
      });

      const data = await safeParseJson(res);

      if (!res.ok) {
        if (res.status === 429 || data.limitReached) {
          setSessionStats((prev) => ({ ...prev, promptCount: 15 }));
          setUpsellModalOpen(true);
          throw new Error(data.error || 'Session prompt limit reached (15/15).');
        }
        throw new Error(data.error || 'Failed to generate prompt');
      }

      if (data.promptCount !== undefined) {
        setSessionStats({
          promptCount: data.promptCount,
          maxLimit: data.maxLimit || 15,
          isUnlimited: Boolean(data.isUnlimited),
        });
      }

      setActiveConversion(data);
      await fetchHistory();
    } catch (err) {
      setGenError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerate = () => {
    if (activeConversion?.original_transcript) {
      runGenerate(activeConversion.original_transcript, 'generate');
    }
  };

  const handleImprove = () => {
    if (activeConversion) {
      const currentText = activeConversion.edited_output || activeConversion.generated_output;
      runGenerate(currentText, 'improve');
    }
  };

  const handleSaveEdit = async (id, newContent) => {
    try {
      const res = await fetch(getApiUrl(`/api/history/${id}`), {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ edited_output: newContent }),
      });
      const data = await res.json();

      if (res.ok) {
        setActiveConversion(data);
        await fetchHistory();
      } else {
        alert(data.error || 'Failed to save edit');
      }
    } catch (err) {
      alert('Failed to update entry: ' + err.message);
    }
  };

  const handleNewPrompt = () => {
    setActiveConversion(null);
    setTranscript('');
    resetTranscript();
    setGenError('');
  };

  const handleSelectHistoryEntry = (entry) => {
    setActiveConversion(entry);
    setTranscript(entry.original_transcript);
    if (entry.language) setSelectedLanguage(entry.language);
    setGenError('');
  };

  const handleDeleteEntry = async (id) => {
    try {
      const res = await fetch(getApiUrl(`/api/history/${id}`), { method: 'DELETE' });
      if (res.ok) {
        if (activeConversion?.id === id) {
          handleNewPrompt();
        }
        await fetchHistory();
      }
    } catch (err) {
      console.error('Delete entry failed:', err);
    }
  };

  const handleClearAllHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all conversion history?')) return;
    try {
      const res = await fetch(getApiUrl('/api/history'), { method: 'DELETE' });
      if (res.ok) {
        handleNewPrompt();
        setHistory([]);
      }
    } catch (err) {
      console.error('Clear history failed:', err);
    }
  };

  // Check admin authorization
  const hasAdminAuth = () => {
    const adminToken = localStorage.getItem('jaffri_admin_token');
    if (adminToken) return true;
    if (user && user.role === 'admin') return true;
    return false;
  };

  const renderContent = () => {
    if (currentPath === '/admin') {
      return (
        <main className="flex-1 overflow-y-auto px-4 py-8 sm:px-8 w-full">
          <AdminDashboard />
        </main>
      );
    }

    if (currentPath === '/settings') {
      return <SettingsPage />;
    }

    if (currentPath === '/privacy') {
      return <PrivacyPage />;
    }

    // Default: Home / Main Tool view
    return (
      <>
        <HistorySidebar
          history={history}
          activeId={activeConversion?.id}
          onSelectEntry={handleSelectHistoryEntry}
          onNewPrompt={handleNewPrompt}
          onDeleteEntry={handleDeleteEntry}
          onClearAll={handleClearAllHistory}
          isOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 max-w-4xl mx-auto w-full space-y-4">
          {/* Top Bar with Mobile Toggle & Prompt Usage Counter */}
          <div className="flex items-center justify-between">
            <div className="lg:hidden flex items-center gap-2">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <PanelLeft className="w-4 h-4 text-indigo-500" />
                <span>History ({history.length})</span>
              </button>
            </div>

            {/* Session Prompt Usage Counter Badge */}
            <div className="ml-auto flex items-center gap-2">
              {sessionStats.isUnlimited ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/10 to-indigo-500/10 border border-amber-200 dark:border-amber-900/60 text-amber-700 dark:text-amber-300 text-[11px] font-extrabold shadow-sm">
                  <Crown className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                  <span>Pro Unlimited Active</span>
                </div>
              ) : (
                <button
                  onClick={() => setUpsellModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition-colors text-[11px] font-bold cursor-pointer shadow-sm"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>
                    Session Prompts: {sessionStats.promptCount}/{sessionStats.maxLimit} Used
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Main Input Component */}
          <IdeaInput
            transcript={transcript}
            setTranscript={setTranscript}
            selectedLanguage={selectedLanguage}
            setSelectedLanguage={setSelectedLanguage}
            isListening={isListening}
            startListening={startListening}
            stopListening={stopListening}
            resetTranscript={resetTranscript}
            isSupported={isSupported}
            speechError={speechError}
            onGenerate={() => runGenerate(transcript, 'generate')}
            isGenerating={isGenerating}
          />

          {/* Generation Error Alert */}
          {genError && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{genError}</span>
              </div>
              <button
                onClick={() => runGenerate(transcript, 'generate')}
                className="px-3 py-1 rounded-lg bg-red-600 text-white font-semibold text-[11px] hover:bg-red-700 transition-colors cursor-pointer"
              >
                Retry
              </button>
            </div>
          )}

          {/* Output Component */}
          <OutputCard
            conversion={activeConversion}
            onRegenerate={handleRegenerate}
            onImprove={handleImprove}
            onSaveEdit={handleSaveEdit}
            isGenerating={isGenerating}
            providerUsed={activeConversion?.providerUsed}
          />
        </main>
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-sans transition-colors duration-200">
      <Header />
      <div className="flex-1 flex overflow-hidden">{renderContent()}</div>

      <UpsellModal
        isOpen={upsellModalOpen}
        onClose={() => setUpsellModalOpen(false)}
        sessionId={sessionId}
        onUpgraded={() => {
          setSessionStats((prev) => ({ ...prev, isUnlimited: true }));
        }}
      />
    </div>
  );
}
