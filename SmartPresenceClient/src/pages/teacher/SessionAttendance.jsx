import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';

const SessionAttendance = () => {
  return (
    <Layout>
      <div className="max-w-5xl">
        <h1 className="text-3xl font-bold text-white mb-6">Présences de la session</h1>
        <Card>
          <div className="flex gap-3 mb-6">
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm">
              Générer QR
            </button>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm">
              Exporter
            </button>
          </div>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="text-left text-white py-2">Étudiant</th>
                <th className="text-left text-white py-2">Statut</th>
                <th className="text-left text-white py-2">Heure</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-700">
                <td className="text-gray-400 py-2">Aucun étudiant</td>
                <td className="text-gray-400 py-2">-</td>
                <td className="text-gray-400 py-2">-</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </div>
    </Layout>
  );
};

export default SessionAttendance;
