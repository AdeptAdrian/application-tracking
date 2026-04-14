import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { api } from '../api';

export default function SettingsPanel({ settings, gmailStatus, ollamaStatus, onClose, onUpdateSetting, onExportCsv, onClearData, addToast }) {
  const [ollamaEndpoint, setOllamaEndpoint] = useState(settings.ollama_endpoint || 'http://localhost:11434');
  const [ollamaModel, setOllamaModel] = useState(settings.ollama_model || 'gemma3');
  const [pollingInterval, setPollingInterval] = useState(settings.polling_interval || 30);
  const [ollamaReachable, setOllamaReachable] = useState(ollamaStatus.reachable);

  useEffect(() => {
    checkOllama();
  }, []);

  const checkOllama = async () => {
    try {
      const res = await api.getOllamaStatus();
      setOllamaReachable(res.reachable);
    } catch {
      setOllamaReachable(false);
    }
  };

  const handleConnectGmail = async () => {
    try {
      const { url } = await api.getGmailAuthUrl();
      window.open(url, '_blank');
    } catch (err) {
      addToast('Failed to get auth URL: ' + err.message, 'error');
    }
  };

  const handleDisconnect = async () => {
    try {
      await api.disconnectGmail();
      addToast('Gmail disconnected', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const theme = settings.theme || 'light';

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-96 bg-white dark:bg-gray-800 shadow-xl z-50 overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          <section>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Appearance</h3>
            <div className="flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
              {[
                { value: 'light', label: 'Light', icon: '☀️' },
                { value: 'dark', label: 'Dark', icon: '🌙' },
                { value: 'auto', label: 'Auto', icon: '🖥' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => onUpdateSetting('theme', opt.value)}
                  className={`flex-1 py-2 text-sm font-medium text-center ${
                    theme === opt.value
                      ? 'bg-blue-600 text-white'
                      : 'hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  {opt.icon} {opt.label}
                </button>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Gmail Connection</h3>
            {gmailStatus.connected ? (
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-sm">{gmailStatus.email}</span>
                </div>
                <button
                  onClick={handleDisconnect}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
                >
                  Disconnect
                </button>
                <p className="text-xs text-gray-500">Last scan: {gmailStatus.lastScan || 'Never'}</p>
              </div>
            ) : (
              <button
                onClick={handleConnectGmail}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium text-sm"
              >
                Connect Gmail
              </button>
            )}
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Scan Settings</h3>
            <label className="block text-sm mb-1">Polling interval (minutes)</label>
            <input
              type="number"
              value={pollingInterval}
              onChange={(e) => setPollingInterval(Number(e.target.value))}
              onBlur={() => onUpdateSetting('polling_interval', pollingInterval)}
              min={0}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
            />
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Ollama Configuration</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-sm mb-1">Endpoint URL</label>
                <input
                  type="text"
                  value={ollamaEndpoint}
                  onChange={(e) => setOllamaEndpoint(e.target.value)}
                  onBlur={() => {
                    onUpdateSetting('ollama_endpoint', ollamaEndpoint);
                    setTimeout(checkOllama, 500);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                />
              </div>
              <div>
                <label className="block text-sm mb-1">Model name</label>
                <input
                  type="text"
                  value={ollamaModel}
                  onChange={(e) => setOllamaModel(e.target.value)}
                  onBlur={() => onUpdateSetting('ollama_model', ollamaModel)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <span className={`h-2 w-2 rounded-full ${ollamaReachable ? 'bg-green-500' : 'bg-red-500'}`} />
                <span>{ollamaReachable ? 'Ollama connected' : 'Ollama not reachable'}</span>
              </div>
            </div>
          </section>

          <section>
            <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Data Management</h3>
            <div className="space-y-3">
              <button
                onClick={onExportCsv}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-sm"
              >
                Export CSV
              </button>
              <button
                onClick={onClearData}
                className="w-full px-4 py-2 border border-red-300 dark:border-red-600 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-sm"
              >
                Clear All Data
              </button>
            </div>
          </section>
        </div>
      </div>
    </>
  );
}
