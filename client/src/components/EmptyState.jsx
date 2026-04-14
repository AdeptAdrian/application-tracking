import { Inbox } from 'lucide-react';

export default function EmptyState({ onAdd }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 py-16 flex flex-col items-center justify-center text-center">
      <Inbox className="h-16 w-16 text-gray-300 dark:text-gray-600 mb-4" />
      <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
      <p className="text-gray-500 dark:text-gray-400 mb-6">
        Connect your Gmail and scan, or add an application manually.
      </p>
      <button
        onClick={onAdd}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
      >
        Add Application
      </button>
    </div>
  );
}
