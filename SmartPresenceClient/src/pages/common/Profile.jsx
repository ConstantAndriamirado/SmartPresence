import { useAuth } from '../../hooks';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Loader from '../../components/common/Loader';
// usersAPI not needed here

const Profile = () => {
  const { user, loading } = useAuth();

  return (
    <Layout>
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-white mb-6">Mon Profil</h1>

        <Card>
          <div className="space-y-6">
            {loading ? (
              <Loader />
            ) : (
              <>
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 flex items-center justify-center text-white text-2xl font-bold">
                    {user?.full_name?.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-white">{user?.full_name}</h2>
                    <p className="text-gray-400">{user?.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Rôle</p>
                    <p className="text-white font-medium capitalize">{user?.role}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm mb-1">Inscrit depuis</p>
                    <p className="text-white font-medium">
                      {new Date(user?.created_at).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Profile;
