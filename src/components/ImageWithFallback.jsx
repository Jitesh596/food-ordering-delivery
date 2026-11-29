import { FALLBACK_IMAGE } from '../services/api';

export default function ImageWithFallback({ src, alt, className = '' }) {
  return (
    <img
      className={className}
      src={src || FALLBACK_IMAGE}
      alt={alt || ''}
      onError={e => {
        if (e.currentTarget.src !== FALLBACK_IMAGE) {
          e.currentTarget.src = FALLBACK_IMAGE;
        }
      }}
    />
  );
}
