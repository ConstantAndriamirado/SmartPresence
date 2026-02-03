import Card from '../common/Card';

const AttendanceTable = ({ attendances, onStatusChange, onVerifyChange }) => {
  if (!attendances || attendances.length === 0) {
    return (
      <Card className="p-8 text-center">
        <p className="text-gray-400">Aucune donnée de présence pour le moment</p>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10 bg-white/5">
              <th className="px-6 py-3 text-left text-gray-300 font-semibold">Étudiant</th>
              <th className="px-6 py-3 text-left text-gray-300 font-semibold">Email</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">Statut</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">Heure d'arrivée</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">Vérifiée</th>
              <th className="px-6 py-3 text-center text-gray-300 font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody>
            {attendances.map((att) => (
              <tr key={att.id} className="border-b border-white/10 hover:bg-white/5 transition">
                <td className="px-6 py-4 text-white font-medium">{att.student?.full_name || 'N/A'}</td>
                <td className="px-6 py-4 text-gray-300 text-sm">{att.student?.email || 'N/A'}</td>
                <td className="px-6 py-4 text-center">
                  <select
                    value={att.status}
                    onChange={(e) => onStatusChange?.(att.id, e.target.value)}
                    className="bg-white/10 text-white px-3 py-1 rounded text-sm border border-white/20"
                  >
                    <option value="present">🟢 Présent</option>
                    <option value="late">🟡 En retard</option>
                    <option value="absent">🔴 Absent</option>
                  </select>
                </td>
                <td className="px-6 py-4 text-center text-gray-300 text-sm">
                  {att.scanned_at
                    ? new Date(att.scanned_at).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '-'}
                </td>
                <td className="px-6 py-4 text-center">
                  <input
                    type="checkbox"
                    checked={att.verified || false}
                    onChange={(e) => onVerifyChange?.(att.id, e.target.checked)}
                    className="w-5 h-5 cursor-pointer"
                  />
                </td>
                <td className="px-6 py-4 text-center">
                  <button
                    onClick={() => onStatusChange?.(att.id, att.status)}
                    className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white text-sm rounded transition-colors"
                  >
                    Sauver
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

export default AttendanceTable;
