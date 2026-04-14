const cards = [
  { key: '', label: 'Total Applications', stat: 'total' },
  { key: 'applied', label: 'Applied', stat: 'applied' },
  { key: 'interviewing', label: 'Interviewing', stat: 'interviewing' },
  { key: 'offer', label: 'Offer', stat: 'offer' },
  { key: 'rejected', label: 'Rejected', stat: 'rejected' },
  { key: 'no_response', label: 'No Response', stat: 'no_response' },
];

export default function StatsCards({ stats, onFilter, activeFilter }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {cards.map((card) => (
        <button
          key={card.stat}
          onClick={() => onFilter(card.key)}
          className={`p-4 rounded-xl border text-left transition-colors ${
            activeFilter === card.key
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-blue-300'
          }`}
        >
          <div className="text-2xl font-bold">{stats[card.stat]}</div>
          <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{card.label}</div>
        </button>
      ))}
    </div>
  );
}
