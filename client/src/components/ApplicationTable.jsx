import ApplicationRow from './ApplicationRow';

export default function ApplicationTable({ applications, onEdit, onDelete }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Company</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Position</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Status</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Date Applied</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Source</th>
              <th className="text-left px-4 py-3 text-sm font-medium text-gray-500 dark:text-gray-400">Actions</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <ApplicationRow key={app.id} app={app} onEdit={onEdit} onDelete={onDelete} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
