import { useState } from 'react';
import { Music2 } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function SmartImage({ src, alt, className = '' }: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#1b2b2b] via-[#1e1e1e] to-[#262018] text-neutral-400 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Music2 className="w-8 h-8 text-[#088F8F] mb-2 opacity-80" />
        <span className="text-xs font-medium tracking-tight text-neutral-400 px-3 text-center line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
