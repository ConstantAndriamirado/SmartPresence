const Card = ({ children, className = '', ...props }) => (
  <div className={`bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 ${className}`} {...props}>
    {children}
  </div>
);

export default Card;
