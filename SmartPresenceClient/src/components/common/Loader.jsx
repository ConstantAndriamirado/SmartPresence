const Loader = ({ size = 'md', text = 'Chargement...' }) => {
  const sizeClass = size === 'sm' ? 'w-6 h-6' : size === 'lg' ? 'w-16 h-16' : 'w-12 h-12';
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className={`${sizeClass} border-2 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin`}></div>
      {text && <p className="text-gray-400 text-sm">{text}</p>}
    </div>
  );
};

export default Loader;
