export default function Button({ variant = 'primary', loading = false, children, className = '', ...props }) {
  return (
    <button className={`btn btn-${variant} ${className}`} disabled={loading || props.disabled} {...props}>
      {loading ? <span className="spinner sm" /> : children}
    </button>
  );
}
