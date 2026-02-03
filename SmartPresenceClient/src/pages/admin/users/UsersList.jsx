import Layout from '../../../components/layout/Layout';
import Card from '../../../components/common/Card';

const UsersList = () => {
  return (
    <Layout>
      <div className="max-w-6xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">Utilisateurs</h1>
          <a href="/admin/users/create" className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded">
            + Nouveau
          </a>
        </div>
        <Card>
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-600">
                <th className="text-left text-white py-2">Nom</th>
                <th className="text-left text-white py-2">Email</th>
                <th className="text-left text-white py-2">Rôle</th>
                <th className="text-left text-white py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-gray-700">
                <td colSpan="4" className="text-gray-400 py-4 text-center">Aucun utilisateur</td>
              </tr>
            </tbody>
          </table>
        </Card>
      </div>
    </Layout>
  );
};

export default UsersList;
