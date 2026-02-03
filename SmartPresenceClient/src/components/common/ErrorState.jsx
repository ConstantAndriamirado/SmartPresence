const ErrorState = ({ title = 'Erreur', message = 'Une erreur s\'est produite', onRetry = null }) => (
  <div className="flex flex-col items-center justify-center py-12 px-6">
    <div className="w-16 h-16 flex items-center justify-center rounded-full bg-red-500/20 mb-4">
      <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4v2m0 4v2M5.172 5.172a4 4 0 015.656 0l8.485 8.485a4 4 0 010 5.656l-8.485 8.485a4 4 0 01-5.656 0L5.172 19.828a4 4 0 010-5.656l8.485-8.485a4 4 0 010-5.656M11 10h.01M7 7h.01" />
      </svg>
    </div>
    <h3 className="text-white font-semibold mb-2">{title}</h3>
    <p className="text-gray-400 text-sm text-center mb-6 max-w-xs">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 border border-indigo-500/50 rounded-lg text-sm transition-colors"
      >
        Réessayer
      </button>
    )}
  </div>
);

export default ErrorState;
