export default function Spinner({ size = 16, className = '', label = 'Loading' }) {
  return (
    <span
      className={`spinner ${className}`}
      style={{ width: size, height: size }}
      role="status"
      aria-label={label}
    />
  );
}
