const Badge = ({ children, variant = 'default', size = 'md' }) => {
  const variants = {
    default: 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/50',
    success: 'bg-green-500/20 text-green-300 border border-green-500/50',
    danger: 'bg-red-500/20 text-red-300 border border-red-500/50',
    warning: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/50',
  };

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
  };

  return <span className={`inline-block rounded-full font-medium ${variants[variant]} ${sizes[size]}`}>{children}</span>;
};

export default Badge;
