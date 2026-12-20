import { useState } from 'react';
import { Nut } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  imgClassName?: string;
}

/**
 * Resilient image container that guarantees zero broken image frames
 * across all product cards, hero slots, and admin uploads.
 */
export function SafeImage({ src, alt, className = '', imgClassName = '' }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#f5ece0] text-[#8d6b57] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Nut className="w-8 h-8 mb-2 opacity-60" strokeWidth={1.3} />
        <span className="text-xs font-serif tracking-wide text-center px-4 opacity-80">{alt}</span>
      </div>
    );
  }

  return (
    <div className={`overflow-hidden bg-[#f5ece0] ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`w-full h-full object-cover ${imgClassName}`}
      />
    </div>
  );
}
