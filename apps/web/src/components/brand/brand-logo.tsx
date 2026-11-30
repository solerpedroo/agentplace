import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

const SOURCES = {
  full: {
    src: "/brand/logo-agentplace.svg",
    width: 180,
    height: 40,
  },
  inverse: {
    src: "/brand/logo-agentplace-inverso.svg",
    width: 180,
    height: 40,
  },
  mark: {
    src: "/brand/simbolo-agentplace.svg",
    width: 36,
    height: 36,
  },
} as const;

export type BrandLogoVariant = keyof typeof SOURCES;

type BrandLogoProps = {
  variant?: BrandLogoVariant;
  /** Link target; `false` renders a non-link mark (decorative when next to text). */
  href?: string | false;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  width?: number;
  height?: number;
};

/**
 * Official AgentPlace wordmark / mark.
 * When linking home, accessible name is “AgentPlace, início”.
 */
export function BrandLogo({
  variant = "full",
  href = "/",
  className,
  imgClassName,
  priority = false,
  width,
  height,
}: BrandLogoProps) {
  const asset = SOURCES[variant];
  const w = width ?? asset.width;
  const h = height ?? asset.height;

  const image = (
    <Image
      src={asset.src}
      alt={href === false ? "AgentPlace" : ""}
      width={w}
      height={h}
      priority={priority}
      className={cn("h-auto w-auto", imgClassName)}
      unoptimized
    />
  );

  if (href === false) {
    return <span className={cn("inline-flex items-center", className)}>{image}</span>;
  }

  return (
    <Link
      href={href}
      aria-label="AgentPlace, início"
      className={cn(
        "inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        className,
      )}
    >
      {image}
    </Link>
  );
}
