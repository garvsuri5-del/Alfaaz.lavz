import { LOGO_ASSET_PATH } from '../data/alfaazData';

interface AlfaazLogoProps {
  alt?: string;
  className?: string;
  imgClassName?: string;
  eager?: boolean;
}

/**
 * Renders the official Alfaaz obsidian flaming-microphone emblem while
 * masking out the tiny bottom-right corner mark on pure obsidian ground.
 */
export function AlfaazLogo({
  alt = 'Alfaaz — My Words Matter Official Logo',
  className = '',
  imgClassName = '',
  eager = false,
}: AlfaazLogoProps) {
  return (
    <div className={`relative overflow-hidden bg-[#040404] ${className}`}>
      <img
        src={LOGO_ASSET_PATH}
        alt={alt}
        draggable={false}
        referrerPolicy="no-referrer"
        fetchPriority={eager ? 'high' : undefined}
        loading={eager ? undefined : 'lazy'}
        decoding={eager ? undefined : 'async'}
        className={`h-full w-full select-none object-contain ${imgClassName}`}
      />
      {/* Seamless obsidian cover over the faint bottom-right corner watermark */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 h-[19%] w-[19%] bg-[radial-gradient(circle_at_70%_70%,#040404_55%,transparent_100%)]"
      />
    </div>
  );
}
