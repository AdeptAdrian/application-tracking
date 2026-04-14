import { useState, useEffect, useCallback } from 'react';
import { api } from './api';
import { useTheme } from './hooks/useTheme';
import Header from './components/Header';
import StatsCards from './components/StatsCards';
import ApplicationTable from './components/ApplicationTable';
import EmptyState from './components/EmptyState';
import AddApplicationModal from './components/AddApplicationModal';
import EditApplicationModal from './components/EditApplicationModal';
import SettingsPanel from './components/SettingsPanel';
import Toast from './components/Toast';

export default function App() {
  const [applications, setApplications] = useState([]);
  const [settings, setSettings] = useState({});
  const [gmailStatus, setGmailStatus] = useState({ connected: false, email: null, lastScan: null });
  const [ollamaStatus, setOllamaStatus] = useState({ reachable: false });
  const [theme, setTheme] = useTheme('light');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [editApp, setEditApp] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [scanning, setScanning] = useState(false);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now().toString();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const loadApplications = useCallback(async () => {
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const data = await api.getApplications(params);
      setApplications(data);
    } catch (err) {
      addToast(err.message, 'error');
    }
  }, [statusFilter, search, addToast]);

  const loadSettings = useCallback(async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
      if (data.theme) setTheme(data.theme);
    } catch {}
  }, [setTheme]);

  const loadStatuses = useCallback(async () => {
    try {
      const [gmail, ollama] = await Promise.all([api.getGmailStatus(), api.getOllamaStatus()]);
      setGmailStatus(gmail);
      setOllamaStatus(ollama);
    } catch {}
  }, []);

  useEffect(() => { loadApplications(); }, [loadApplications]);
  useEffect(() => { loadSettings(); loadStatuses(); }, [loadSettings, loadStatuses]);
  useEffect(() => {
    const interval = setInterval(loadStatuses, 30000);
    return () => clearInterval(interval);
  }, [loadStatuses]);

  const handleCreate = async (data) => {
    try {
      await api.createApplication(data);
      setShowAdd(false);
      addToast('Application added', 'success');
      loadApplications();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      await api.updateApplication(id, data);
      setEditApp(null);
      addToast('Application updated', 'success');
      loadApplications();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.deleteApplication(id);
      addToast('Application deleted', 'success');
      loadApplications();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleScan = async () => {
    setScanning(true);
    try {
      const result = await api.scanGmail();
      addToast(`Scan complete: ${result.apps_created} new applications found`, 'success');
      loadApplications();
    } catch (err) {
      addToast('Scan failed: ' + err.message, 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleExportCsv = () => {
    const headers = ['Company', 'Position', 'Status', 'Date Applied', 'Source', 'Location', 'Salary', 'Contact', 'URL', 'Notes'];
    const rows = applications.map((a) => [
      a.company, a.position, a.status, a.date_applied, a.source,
      a.location || '', a.salary || '', a.contact || '', a.url || '', (a.notes || '').replace(/"/g, '""'),
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.map((c) => `"${c}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'applications.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleUpdateSetting = async (key, value) => {
    try {
      await api.updateSetting(key, value);
      setSettings((s) => ({ ...s, [key]: value }));
      if (key === 'theme') setTheme(value);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const stats = {
    total: applications.length,
    applied: applications.filter((a) => a.status === 'applied').length,
    interviewing: applications.filter((a) => a.status === 'interviewing').length,
    offer: applications.filter((a) => a.status === 'offer').length,
    rejected: applications.filter((a) => a.status === 'rejected').length,
    no_response: applications.filter((a) => a.status === 'no_response').length,
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <Header
        gmailStatus={gmailStatus}
        ollamaStatus={ollamaStatus}
        onOpenSettings={() => setShowSettings(true)}
      />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <StatsCards stats={stats} onFilter={setStatusFilter} activeFilter={statusFilter} />

        <div className="flex flex-wrap items-center gap-3 mt-6 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <input
              type="text"
              placeholder="Search applications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            />
            <svg className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800"
          >
            <option value="">All statuses</option>
            <option value="applied">Applied</option>
            <option value="interviewing">Interviewing</option>
            <option value="offer">Offer</option>
            <option value="rejected">Rejected</option>
            <option value="no_response">No Response</option>
          </select>

          <button
            onClick={() => setShowAdd(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
          >
            + Add Application
          </button>
          <button
            onClick={handleExportCsv}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 font-medium flex items-center gap-2"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            Export CSV
          </button>
          <button
            onClick={handleScan}
            disabled={scanning || !gmailStatus.connected}
            className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 font-medium flex items-center gap-2 disabled:opacity-50"
          >
            <svg className={`h-4 w-4 ${scanning ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
            {scanning ? 'Scanning...' : 'Scan Now'}
          </button>
        </div>

        {applications.length === 0 && !search && !statusFilter ? (
          <EmptyState onAdd={() => setShowAdd(true)} />
        ) : (
          <ApplicationTable
            applications={applications}
            onEdit={setEditApp}
            onDelete={handleDelete}
          />
        )}
      </main>

      {showAdd && (
        <AddApplicationModal onClose={() => setShowAdd(false)} onSave={handleCreate} />
      )}
      {editApp && (
        <EditApplicationModal
          application={editApp}
          onClose={() => setEditApp(null)}
          onSave={(data) => handleUpdate(editApp.id, data)}
        />
      )}
      {showSettings && (
        <SettingsPanel
          settings={settings}
          gmailStatus={gmailStatus}
          ollamaStatus={ollamaStatus}
          onClose={() => setShowSettings(false)}
          onUpdateSetting={handleUpdateSetting}
          onExportCsv={handleExportCsv}
          onClearData={async () => {
            if (!confirm('Delete ALL applications? This cannot be undone.')) return;
            for (const app of applications) {
              await api.deleteApplication(app.id);
            }
            addToast('All data cleared', 'success');
            loadApplications();
          }}
          addToast={addToast}
        />
      )}

      <div className="fixed bottom-4 right-4 flex flex-col gap-2 z-50">
        {toasts.map((t) => (
          <Toast key={t.id} toast={t} onClose={() => removeToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
