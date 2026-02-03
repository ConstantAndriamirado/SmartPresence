const EmptyState = ({ icon = '📭', title = 'Aucune donnée', message = 'Aucun élément à afficher' }) => (
  <div className="flex flex-col items-center justify-center py-12 px-6">
    <div className="text-5xl mb-4">{icon}</div>
    <h3 className="text-white font-semibold mb-2">{title}</h3>
    <p className="text-gray-400 text-sm text-center max-w-xs">{message}</p>
  </div>
);

export default EmptyState;
