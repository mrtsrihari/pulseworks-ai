export default function Spinner({ fullScreen = false, label = 'Loading…' }) {
  return (
    <div className={fullScreen ? 'spinner-wrap full' : 'spinner-wrap'} role="status" aria-live="polite">
      <span className="spinner" />
      <span className="sr-only">{label}</span>
    </div>
  );
}
