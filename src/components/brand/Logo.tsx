import Image from "next/image";

interface BrandArtProps {
  className?: string;
  preload?: boolean;
}

/**
 * The supplied Expense Tracker logo, exported from the source artwork as two
 * transparent PNGs: the full stacked lockup and the compact mark.
 * Both are small, pre-sized files, so they are served as-is without the image
 * optimizer touching their crisp edges.
 */
export function BrandMark({ className = "h-10 w-auto", preload = false }: BrandArtProps) {
  return (
    <Image
      src="/brand/logo-mark.png"
      alt=""
      width={238}
      height={233}
      unoptimized
      preload={preload}
      className={className}
    />
  );
}

export function BrandLockup({
  className = "h-24 w-auto",
  preload = false,
  alt = "Expense Tracker",
}: BrandArtProps & { alt?: string }) {
  return (
    <Image
      src="/brand/logo-lockup.png"
      alt={alt}
      width={340}
      height={391}
      unoptimized
      preload={preload}
      className={className}
    />
  );
}

/**
 * The mark on a warm cream tile. Used where the logo sits on the dark forest
 * surfaces (sidebar, sign-in showcase) so the black figure keeps its contrast
 * and the artwork stays true to the supplied colours.
 */
export function BrandTile({ className = "size-11", preload = false }: BrandArtProps) {
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-[24%] bg-[#f2f3f4] shadow-[0_10px_24px_-14px_rgba(0,0,0,0.65)] ring-1 ring-black/[0.06] ${className}`}
    >
      <BrandMark className="h-auto w-[80%]" preload={preload} />
    </span>
  );
}
