import Card from '../common/Card';

const SessionStatusBadge = ({ status }) => {
  const config = {
    upcoming: { bg: 'bg-blue-500/20', text: 'text-blue-300', label: '📅 À venir' },
    active: { bg: 'bg-green-500/20', text: 'text-green-300', label: '🔴 En cours' },
    completed: { bg: 'bg-gray-500/20', text: 'text-gray-300', label: '✅ Terminée' },
  };

  const style = config[status] || config.upcoming;

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${style.bg} ${style.text}`}>
      {style.label}
    </span>
  );
};

const SessionTable = ({ sessions, onSelectSession }) => {
  if (!sessions || sessions.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-400">Aucune session pour ce cours</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="px-6 py-3 text-left text-gray-300 font-semibold">Date</th>
              <th className="px-6 py-3 text-left text-gray-300 font-semibold">Heure</th>
              <th className="px-6 py-3 text-left text-gray-300 font-semibold">Salle</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">État</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((session) => (
              <tr key={session.id} className="border-b border-white/10 hover:bg-white/5 transition">
                <td className="px-6 py-4 text-white">
                  {new Date(session.start_time).toLocaleDateString('fr-FR')}
                </td>
                <td className="px-6 py-4 text-gray-300">
                  {new Date(session.start_time).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  -{' '}
                  {new Date(session.end_time).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </td>
                <td className="px-6 py-4 text-gray-300">{session.room || 'N/A'}</td>
                <td className="px-6 py-4 text-center">
                  <SessionStatusBadge status={session.status || 'upcoming'} />
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => onSelectSession(session.id)}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Entrer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};

export { SessionStatusBadge, SessionTable };
