import { X } from 'lucide-react';

const styles = {
  success: 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-700 text-green-800 dark:text-green-200',
  error: 'bg-red-50 dark:bg-red-900/30 border-red-300 dark:border-red-700 text-red-800 dark:text-red-200',
  warning: 'bg-amber-50 dark:bg-amber-900/30 border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-200',
  info: 'bg-blue-50 dark:bg-blue-900/30 border-blue-300 dark:border-blue-700 text-blue-800 dark:text-blue-200',
};

export default function Toast({ toast, onClose }) {
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-lg ${styles[toast.type] || styles.info}`}>
      <span className="text-sm flex-1">{toast.message}</span>
      <button onClick={onClose} className="shrink-0">
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}
