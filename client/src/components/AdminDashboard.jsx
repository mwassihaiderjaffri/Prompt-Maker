import React, { useState, useEffect } from 'react';
import {
  Shield,
  Lock,
  User,
  LogOut,
  RefreshCw,
  Trash2,
  Cpu,
  CheckCircle2,
  XCircle,
  Activity,
  Calendar,
  Hash,
  Key,
  Eye,
  EyeOff,
  Save,
  Search,
  Users,
  FileText,
  X,
  TrendingUp,
  UserCheck,
  UserCog,
  ChevronRight,
  Filter,
} from 'lucide-react';
import { useRouter } from '../context/RouterContext';
import { getApiUrl } from '../config';

export function AdminDashboard() {
  const [token, setToken] = useState(() => localStorage.getItem('jaffri_admin_token') || '');
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [overviewData, setOverviewData] = useState(null);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');
  const [deleteSuccess, setDeleteSuccess] = useState('');

  // API Key Form State
  const [geminiKeyInput, setGeminiKeyInput] = useState('');
  const [openaiKeyInput, setOpenaiKeyInput] = useState('');
  const [priorityInput, setPriorityInput] = useState('gemini,openai');

  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showOpenaiKey, setShowOpenaiKey] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsSuccess, setSettingsSuccess] = useState('');

  // Conversation & User Viewer State
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('ALL');
  const [selectedConversion, setSelectedConversion] = useState(null);

  // Per-User Inspection State
  const [selectedUserForHistory, setSelectedUserForHistory] = useState(null);
  const [userHistoryData, setUserHistoryData] = useState([]);
  const [isLoadingUserHistory, setIsLoadingUserHistory] = useState(false);
  const [userSearchQuery, setUserSearchQuery] = useState('');

  const handleLogout = (reason) => {
    localStorage.removeItem('jaffri_admin_token');
    setToken('');
    setOverviewData(null);
    if (reason) setLoginError(reason);
  };

  const fetchOverview = async (authToken) => {
    const activeToken = authToken || token;
    if (!activeToken) return;

    setIsLoadingData(true);
    setDataError('');
    try {
      const res = await fetch(getApiUrl('/api/admin/overview'), {
        headers: {
          Authorization: `Bearer ${activeToken}`,
        },
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          handleLogout('Session expired or invalid token. Please log in again.');
          return;
        }
        throw new Error(data.error || 'Failed to fetch overview data.');
      }
      setOverviewData(data);
      if (data.systemStatus?.priorityOrder) {
        setPriorityInput(data.systemStatus.priorityOrder);
      }
    } catch (err) {
      setDataError(err.message);
    } finally {
      setIsLoadingData(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchOverview(token);
    }
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setIsLoggingIn(true);

    try {
      const res = await fetch(getApiUrl('/api/admin/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: usernameInput, password: passwordInput }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Invalid admin credentials');
      }

      localStorage.setItem('jaffri_admin_token', data.token);
      setToken(data.token);
      setUsernameInput('');
      setPasswordInput('');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSettingsSuccess('');
    setDataError('');

    try {
      const payload = {
        priorityOrder: priorityInput,
      };

      if (geminiKeyInput.trim()) payload.geminiApiKey = geminiKeyInput.trim();
      if (openaiKeyInput.trim()) payload.openaiApiKey = openaiKeyInput.trim();

      const res = await fetch(getApiUrl('/api/admin/settings'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          handleLogout('Session expired or invalid token. Please log in again.');
          return;
        }
        throw new Error(data.error || 'Failed to update API key settings');
      }

      setSettingsSuccess('API Key configuration saved & connected successfully!');
      setGeminiKeyInput('');
      setOpenaiKeyInput('');
      setTimeout(() => setSettingsSuccess(''), 4000);
      fetchOverview(token);
    } catch (err) {
      setDataError('Error saving API keys: ' + err.message);
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleDeleteConversion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this conversion entry?')) return;

    try {
      const res = await fetch(getApiUrl(`/api/admin/conversions/${id}`), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          handleLogout('Session expired or invalid token. Please log in again.');
          return;
        }
        throw new Error(data.error || 'Failed to delete conversion');
      }

      setDeleteSuccess('Conversion deleted successfully.');
      if (selectedConversion?.id === id) {
        setSelectedConversion(null);
      }
      setTimeout(() => setDeleteSuccess(''), 3000);
      fetchOverview(token);
    } catch (err) {
      setDataError('Delete error: ' + err.message);
    }
  };

  const handleInspectUserHistory = async (userObj) => {
    setSelectedUserForHistory(userObj);
    setIsLoadingUserHistory(true);
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${userObj.id}/conversions`), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok) {
        setUserHistoryData(data.conversions || []);
      } else {
        alert(data.error || 'Failed to fetch user history');
      }
    } catch (err) {
      alert('Error fetching user history: ' + err.message);
    } finally {
      setIsLoadingUserHistory(false);
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${userId}/role`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        fetchOverview(token);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update user role');
      }
    } catch (err) {
      alert('Error updating user role: ' + err.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user account and all their prompt history?')) return;
    try {
      const res = await fetch(getApiUrl(`/api/admin/users/${userId}`), {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (res.ok) {
        if (selectedUserForHistory?.id === userId) {
          setSelectedUserForHistory(null);
        }
        fetchOverview(token);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete user account');
      }
    } catch (err) {
      alert('Error deleting user: ' + err.message);
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return 'N/A';
    try {
      return new Date(isoString).toLocaleString();
    } catch (_) {
      return isoString;
    }
  };

  const formatShortDate = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[1]}/${parts[2]}`;
    }
    return dateStr;
  };

  // Filter conversions
  const filteredConversions = (overviewData?.conversions || []).filter((conv) => {
    const matchesLang = languageFilter === 'ALL' || conv.language === languageFilter;
    const query = searchQuery.toLowerCase().trim();
    if (!query) return matchesLang;

    const matchesId = conv.id.toLowerCase().includes(query);
    const matchesOriginal = conv.original_transcript.toLowerCase().includes(query);
    const matchesOutput = (conv.edited_output || conv.generated_output).toLowerCase().includes(query);

    return matchesLang && (matchesId || matchesOriginal || matchesOutput);
  });

  // Filter users
  const filteredUsers = (overviewData?.users || []).filter((u) => {
    const q = userSearchQuery.toLowerCase().trim();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  if (!token) {
    return (
      <div className="max-w-md mx-auto my-8 sm:my-12 p-6 sm:p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl transition-colors duration-200">
        <div className="text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-indigo-500/20">
            <Shield className="w-7 h-7" />
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
            Admin Authentication Required
          </span>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            Admin Command Center
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Re-authentication required. Standard user accounts must authenticate with Admin credentials to access user directories, API key configs, and conversion logs.
          </p>
        </div>

        {loginError && (
          <div className="mb-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-xs flex items-center gap-2">
            <XCircle className="w-4.5 h-4.5 shrink-0" />
            <span>{loginError}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Admin Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="text"
                required
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="M.Wassi Haider or admin"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
              Admin Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoggingIn}
            className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-700 hover:opacity-95 transition-all shadow-md shadow-indigo-500/20 disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            {isLoggingIn ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Authenticating Admin...</span>
              </>
            ) : (
              <span>Log In to Command Center</span>
            )}
          </button>
        </form>
      </div>
    );
  }

  const sysStatus = overviewData?.systemStatus || {};
  const dailyStats = overviewData?.dailyStats || [];
  const maxDailyCount = Math.max(...dailyStats.map((d) => d.count), 5);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-indigo-600" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Jaffri Prompter — Admin Command Center
            </h2>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Multi-User Directory management, user history inspection, API key configuration & conversion log oversight.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchOverview()}
            disabled={isLoadingData}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingData ? 'animate-spin' : ''}`} />
            Refresh Overview
          </button>

          <button
            onClick={() => handleLogout()}
            className="px-3.5 py-2 text-xs font-semibold rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {deleteSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{deleteSuccess}</span>
        </div>
      )}

      {settingsSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/50 text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{settingsSuccess}</span>
        </div>
      )}

      {dataError && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-300 text-sm">
          {dataError}
        </div>
      )}

      {/* Activity Analytics Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Registered Users */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Users</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {overviewData?.totalUsers ?? 0}
            </p>
          </div>
        </div>

        {/* Total Conversions */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
            <Hash className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Prompts</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {overviewData?.totalConversions ?? 0}
            </p>
          </div>
        </div>

        {/* Conversions Today */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Prompts Today</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {overviewData?.conversionsToday ?? 0}
            </p>
          </div>
        </div>

        {/* Conversions This Week */}
        <div className="p-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">This Week (7 Days)</p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {overviewData?.conversionsThisWeek ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* ACTIVE MULTI-USER DIRECTORY & ACCOUNTS MANAGEMENT */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                User Directory & Account Management ({filteredUsers.length})
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manage registered user accounts, role permissions, and view per-user prompt history.
              </p>
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={userSearchQuery}
              onChange={(e) => setUserSearchQuery(e.target.value)}
              placeholder="Search user name or email..."
              className="pl-9 pr-3 py-1.5 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-64"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3">User Name & Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Total Prompts</th>
                <th className="px-4 py-3">Joined Date</th>
                <th className="px-4 py-3">Last Active</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No registered user accounts found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((userItem) => (
                  <tr key={userItem.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
                          {userItem.name ? userItem.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 dark:text-slate-100">{userItem.name}</p>
                          <p className="text-[11px] text-slate-500">{userItem.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <select
                        value={userItem.role}
                        onChange={(e) => handleChangeUserRole(userItem.id, e.target.value)}
                        className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border focus:outline-none cursor-pointer ${
                          userItem.role === 'admin'
                            ? 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>

                    <td className="px-4 py-3 font-bold text-indigo-600 dark:text-indigo-400">
                      {userItem.totalPrompts || 0} prompts
                    </td>

                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(userItem.created_at)}
                    </td>

                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                      {formatDate(userItem.lastActive)}
                    </td>

                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleInspectUserHistory(userItem)}
                          className="px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 font-semibold text-[11px] flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>View History</span>
                        </button>

                        <button
                          onClick={() => handleDeleteUser(userItem.id)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-all cursor-pointer"
                          title="Delete User Account"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Per-User History Inspection Modal */}
      {selectedUserForHistory && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-sm">
                  {selectedUserForHistory.name ? selectedUserForHistory.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{selectedUserForHistory.name}</span>
                    <span className="text-xs font-normal text-slate-500">({selectedUserForHistory.email})</span>
                  </h3>
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                    Per-User Interaction History • {userHistoryData.length} total conversions
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedUserForHistory(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              {isLoadingUserHistory ? (
                <div className="py-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Loading user prompt history...</span>
                </div>
              ) : userHistoryData.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-400">
                  This user has not generated any prompts yet.
                </div>
              ) : (
                userHistoryData.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-3"
                  >
                    <div className="flex items-center justify-between text-xs border-b border-slate-200 dark:border-slate-800/80 pb-2">
                      <span className="font-mono text-slate-400">{formatDate(item.created_at)}</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300">
                        {item.language || 'Urdu'}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Raw Spoken Idea:
                      </p>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-mono bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                        {item.original_transcript}
                      </p>
                    </div>

                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                        Structured Engineered Prompt:
                      </p>
                      <p className="text-xs text-slate-900 dark:text-slate-100 font-mono bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 whitespace-pre-wrap">
                        {item.edited_output || item.generated_output}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Real Activity Bar Chart */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-indigo-600" />
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Conversion Activity (Last 14 Days)</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Daily prompt engineering volume recorded from database
              </p>
            </div>
          </div>
        </div>

        {dailyStats.length === 0 ? (
          <div className="h-32 flex items-center justify-center text-xs text-slate-400">
            No activity recorded yet.
          </div>
        ) : (
          <div className="pt-4">
            <div className="h-44 flex items-end justify-between gap-1.5 sm:gap-3 px-2 border-b border-slate-200 dark:border-slate-800">
              {dailyStats.map((item) => {
                const heightPercent = Math.max((item.count / maxDailyCount) * 100, 4);
                return (
                  <div key={item.date} className="flex-1 flex flex-col items-center group relative">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 bg-slate-900 text-white text-[10px] py-1 px-2 rounded font-bold whitespace-nowrap z-20 pointer-events-none shadow-lg">
                      {item.date}: {item.count} conversions
                    </div>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-lg transition-all duration-300 ${
                        item.count > 0
                          ? 'bg-gradient-to-t from-indigo-600 to-purple-500 group-hover:from-indigo-500 group-hover:to-pink-500'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-between gap-1.5 sm:gap-3 px-2 mt-2 text-[10px] text-slate-400 font-mono">
              {dailyStats.map((item) => (
                <div key={item.date} className="flex-1 text-center truncate">
                  {formatShortDate(item.date)}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Direct API Key Configuration Settings Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100 dark:border-slate-800">
          <Key className="w-5 h-5 text-indigo-600" />
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Direct API Key Entry & Provider Settings
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enter or update Gemini & OpenAI API keys directly. Keys remain server-side and are displayed only as masked connection status.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4 max-w-4xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Gemini API Key {sysStatus.geminiConfigured && <span className="text-emerald-600 text-[10px] lowercase font-semibold">(active: {sysStatus.geminiKeyMasked})</span>}
              </label>
              <div className="relative">
                <input
                  type={showGeminiKey ? 'text' : 'password'}
                  value={geminiKeyInput}
                  onChange={(e) => setGeminiKeyInput(e.target.value)}
                  placeholder={sysStatus.geminiConfigured ? `Leave blank to keep current (${sysStatus.geminiKeyMasked})` : 'Enter Gemini API Key...'}
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowGeminiKey(!showGeminiKey)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                OpenAI API Key {sysStatus.openaiConfigured && <span className="text-emerald-600 text-[10px] lowercase font-semibold">(active: {sysStatus.openaiKeyMasked})</span>}
              </label>
              <div className="relative">
                <input
                  type={showOpenaiKey ? 'text' : 'password'}
                  value={openaiKeyInput}
                  onChange={(e) => setOpenaiKeyInput(e.target.value)}
                  placeholder={sysStatus.openaiConfigured ? `Leave blank to keep current (${sysStatus.openaiKeyMasked})` : 'Enter OpenAI API Key (sk-proj...)'}
                  className="w-full pl-3 pr-10 py-2.5 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowOpenaiKey(!showOpenaiKey)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  {showOpenaiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
                AI Provider Execution Priority
              </label>
              <select
                value={priorityInput}
                onChange={(e) => setPriorityInput(e.target.value)}
                className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value="gemini,openai">Gemini Primary &rarr; OpenAI Fallback</option>
                <option value="openai,gemini">OpenAI Primary &rarr; Gemini Fallback</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-6 py-2.5 rounded-xl font-semibold text-xs text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 shadow-sm disabled:opacity-50 transition-all flex items-center gap-2 cursor-pointer self-end"
            >
              {isSavingSettings ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>Save & Connect API Keys</span>
            </button>
          </div>
        </form>
      </div>

      {/* Conversation Log Viewer Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              All System Conversions & Logs ({filteredConversions.length})
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search transcripts or prompts..."
                className="pl-9 pr-3 py-1.5 rounded-xl text-xs border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-48 sm:w-64"
              />
            </div>

            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
            >
              <option value="ALL">All Languages</option>
              <option value="Urdu">Urdu</option>
              <option value="English">English</option>
              <option value="Hinglish-Hindi">Hinglish / Hindi</option>
              <option value="Roman Urdu">Roman Urdu</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-3 py-3">Language</th>
                <th className="px-5 py-3">Raw Spoken Idea</th>
                <th className="px-5 py-3">Structured Engineered Prompt Output</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {filteredConversions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-slate-400">
                    No matching conversion entries found.
                  </td>
                </tr>
              ) : (
                filteredConversions.map((conv) => (
                  <tr
                    key={conv.id}
                    onClick={() => setSelectedConversion(conv)}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                  >
                    <td className="px-4 py-3 font-mono text-slate-500 whitespace-nowrap">
                      {formatDate(conv.created_at)}
                    </td>
                    <td className="px-3 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {conv.language || 'Urdu'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-slate-800 dark:text-slate-200 max-w-xs truncate">
                      {conv.original_transcript}
                    </td>
                    <td className="px-5 py-3 text-slate-900 dark:text-slate-100 max-w-sm">
                      <p className="line-clamp-2">{conv.edited_output || conv.generated_output}</p>
                      {conv.edited_output && (
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">
                          [User Edited]
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleDeleteConversion(conv.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/50 transition-all cursor-pointer"
                        title="Delete conversion entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Conversion Detail View Modal */}
      {selectedConversion && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Conversion Entry Details
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  ID: {selectedConversion.id} • {formatDate(selectedConversion.created_at)}
                </p>
              </div>
              <button
                onClick={() => setSelectedConversion(null)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs">
              <div>
                <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Original Spoken Transcript ({selectedConversion.language || 'Urdu'})
                </h4>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-wrap">
                  {selectedConversion.original_transcript}
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-400 uppercase tracking-wider mb-2">
                  Engineered Prompt Output
                </h4>
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-mono leading-relaxed text-slate-900 dark:text-slate-100 whitespace-pre-wrap">
                  {selectedConversion.edited_output || selectedConversion.generated_output}
                </div>
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-950">
              <span className="text-[11px] text-slate-400">
                Language: <strong className="text-slate-700 dark:text-slate-300">{selectedConversion.language}</strong>
              </span>
              <button
                onClick={() => handleDeleteConversion(selectedConversion.id)}
                className="px-3.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Entry</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
