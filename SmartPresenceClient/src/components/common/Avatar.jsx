const Avatar = ({ name = 'User', size = 'md', image = null, className = '' }) => {
  const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : size === 'lg' ? 'w-16 h-16 text-2xl' : 'w-12 h-12 text-lg';
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className={`${sizeClass} ${className} rounded-full bg-gradient-to-r from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold overflow-hidden`}>
      {image ? <img src={image} alt={name} className="w-full h-full object-cover" /> : initials}
    </div>
  );
};

export default Avatar;
