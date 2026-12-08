import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  objectPosition?: string;
  objectFit?: 'object-cover' | 'object-contain';
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/9]',
  objectPosition = 'object-center',
  objectFit = 'object-cover',
  className = '',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className={`relative overflow-hidden border border-[#E5E0D5] bg-[#F3EFE8] ${aspectClass}`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`h-full w-full ${objectFit} ${objectPosition}`}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F3EFE8] to-[#E6E0D3] p-6 text-center text-[#5C6672]">
            <ImageOff className="h-6 w-6 text-[#0369A1]" aria-hidden="true" />
            <p className="max-w-xs text-xs font-medium text-[#18222F]">{alt}</p>
          </div>
        )}
      </div>
      {caption && (
        <figcaption className="mt-2.5 font-serif text-xs italic leading-relaxed text-[#5C6672]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
