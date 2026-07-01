export default function GlassCard({ children, className = '', as: Tag = 'div', ...props }) {
  return (
    <Tag
      {...props}
      className={`rounded-2xl bg-white shadow-glass transition duration-300 hover:-translate-y-0.5 hover:shadow-lift hover:ring-1 hover:ring-bronze/35 ${className}`}
    >
      {children}
    </Tag>
  );
}
