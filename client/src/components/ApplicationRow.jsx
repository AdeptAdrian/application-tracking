import { Pencil, Trash2 } from 'lucide-react';

const statusColors = {
  applied: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
  interviewing: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
  offer: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300',
  rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  no_response: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
};

const statusLabels = {
  applied: 'Applied',
  interviewing: 'Interviewing',
  offer: 'Offer',
  rejected: 'Rejected',
  no_response: 'No Response',
};

export default function ApplicationRow({ app, onEdit, onDelete }) {
  return (
    <tr className="border-b border-gray-100 dark:border-gray-700/50 hover:bg-gray-50 dark:hover:bg-gray-700/30">
      <td className="px-4 py-3 font-medium">{app.company}</td>
      <td className="px-4 py-3">{app.position}</td>
      <td className="px-4 py-3">
        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${statusColors[app.status] || statusColors.applied}`}>
          {statusLabels[app.status] || app.status}
        </span>
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400">{app.date_applied || '—'}</td>
      <td className="px-4 py-3">
        <span className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          {app.source === 'gmail' ? 'Gmail' : 'Manual'}
        </span>
      </td>
      <td className="px-4 py-3">
        <div className="flex items-center gap-1">
          <button onClick={() => onEdit(app)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
            <Pencil className="h-4 w-4 text-gray-500" />
          </button>
          <button onClick={() => onDelete(app.id)} className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
            <Trash2 className="h-4 w-4 text-red-500" />
          </button>
        </div>
      </td>
    </tr>
  );
}
