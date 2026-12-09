import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  caption?: string;
  aspectClass?: string;
  objectPosition?: string;
  objectFit?: 'object-cover' | 'object-contain';
  variant?: 'rounded' | 'arch' | 'wave-card';
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/9]',
  objectPosition = 'object-center',
  objectFit = 'object-cover',
  variant = 'rounded',
  className = '',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  const shapeClass =
    variant === 'arch'
      ? 'rounded-t-[140px] rounded-b-3xl'
      : variant === 'wave-card'
      ? 'rounded-tl-[2.5rem] rounded-br-[2.5rem] rounded-tr-xl rounded-bl-xl'
      : 'rounded-2xl';

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className={`relative overflow-hidden border border-[#DED8CB] bg-[#EFEAE0] shadow-xs ${shapeClass} ${aspectClass}`}
      >
        {!hasError ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            onError={() => setHasError(true)}
            className={`block h-full w-full ${objectFit} ${objectPosition}`}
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
