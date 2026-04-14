import { Settings } from 'lucide-react';

export default function Header({ gmailStatus, ollamaStatus, onOpenSettings }) {
  return (
    <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <h1 className="text-xl font-bold">Job Tracker</h1>
        <div className="flex items-center gap-4">
          {gmailStatus.connected && (
            <div className="flex items-center gap-1.5 text-sm">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <span className="text-gray-600 dark:text-gray-300">{gmailStatus.email}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-sm">
            <span className={`h-2 w-2 rounded-full ${ollamaStatus.reachable ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-gray-600 dark:text-gray-300">
              Ollama {ollamaStatus.reachable ? 'online' : 'offline'}
            </span>
          </div>
          <button
            onClick={onOpenSettings}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
