'use client';

import Image from 'next/image';
import {
  Bean,
  Coffee,
  Croissant,
  CupSoda,
  Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import type { ProductFallbackKind } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ProductVisualProps {
  src?: string;
  alt: string;
  fallbackKind?: ProductFallbackKind;
  className?: string;
  sizes?: string;
}

const FALLBACK_STYLES: Record<
  ProductFallbackKind,
  { icon: typeof Coffee; glow: string; label: string }
> = {
  espresso: {
    icon: Coffee,
    glow: 'from-[#631112]/70 via-[#2F0A0B] to-[#170707]',
    label: 'ESPRESSO',
  },
  cold: {
    icon: CupSoda,
    glow: 'from-[#8A2520]/55 via-[#320A0B] to-[#170707]',
    label: 'COLD BAR',
  },
  bakery: {
    icon: Croissant,
    glow: 'from-[#7A3524]/55 via-[#2E0B0A] to-[#170707]',
    label: 'BAKERY',
  },
  beans: {
    icon: Bean,
    glow: 'from-[#5A2018]/60 via-[#260908] to-[#170707]',
    label: 'ROASTERY',
  },
  default: {
    icon: Sparkles,
    glow: 'from-[#631112]/55 via-[#2F0A0B] to-[#170707]',
    label: 'HOUSE',
  },
};

export function ProductVisual({
  src,
  alt,
  fallbackKind = 'default',
  className,
  sizes = '(max-width: 640px) 50vw, (max-width: 1280px) 25vw, 220px',
}: ProductVisualProps) {
  const [erroredSrc, setErroredSrc] = useState<string | null>(null);
  const showImage = Boolean(src && erroredSrc !== src);
  const fallback = FALLBACK_STYLES[fallbackKind] ?? FALLBACK_STYLES.default;
  const FallbackIcon = fallback.icon;

  return (
    <div
      className={cn(
        'relative overflow-hidden bg-stage-deep flex items-center justify-center',
        className
      )}
    >
      {showImage ? (
        <>
          <Image
            src={src!}
            alt={alt}
            fill
            sizes={sizes}
            referrerPolicy="no-referrer"
            onError={() => setErroredSrc(src!)}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1E0708]/60 via-transparent to-[#1E0708]/10"
          />
        </>
      ) : (
        <div
          className={cn(
            'absolute inset-0 bg-gradient-to-br flex flex-col items-center justify-center gap-2',
            fallback.glow
          )}
        >
          <div className="w-11 h-11 rounded-full border border-accent/40 bg-night/45 flex items-center justify-center text-cream/90">
            <FallbackIcon className="w-5 h-5" strokeWidth={1.6} />
          </div>
          <span className="font-mono text-[9.5px] tracking-[0.22em] text-text-muted/80">
            {fallback.label}
          </span>
        </div>
      )}
    </div>
  );
}
