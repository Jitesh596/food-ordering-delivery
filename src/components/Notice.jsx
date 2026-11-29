import { X } from 'lucide-react';

export default function Notice({ notice, clear }) {
  if (!notice) return null;
  return (
    <div className={`notice ${notice.type}`} role="status">
      <span>{notice.message}</span>
      <button onClick={clear} aria-label="Dismiss notification">
        <X size={15} />
      </button>
    </div>
  );
}
