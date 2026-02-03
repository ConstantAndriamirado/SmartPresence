import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';

const MyAttendance = () => {
  return (
    <Layout>
      <div className="max-w-5xl">
        <h1 className="text-3xl font-bold text-white mb-6">Mes présences</h1>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <p className="text-gray-400 text-sm mb-1">Présences</p>
            <p className="text-3xl font-bold text-indigo-400">0</p>
          </Card>
          <Card>
            <p className="text-gray-400 text-sm mb-1">Absences</p>
            <p className="text-3xl font-bold text-red-400">0</p>
          </Card>
          <Card>
            <p className="text-gray-400 text-sm mb-1">Taux d'assiduité</p>
            <p className="text-3xl font-bold text-green-400">0%</p>
          </Card>
        </div>
        <Card>
          <h3 className="text-lg font-semibold text-white mb-4">Historique</h3>
          <p className="text-gray-400">Aucune présence enregistrée</p>
        </Card>
      </div>
    </Layout>
  );
};

export default MyAttendance;
