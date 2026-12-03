interface BrandMarkProps {
  className?: string;
}

/** Tunnel logo (same drawing as public/icons/logo.svg). Decorative: always pair it with text. */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 512 512" className={className} aria-hidden="true" focusable="false">
      <rect width="512" height="512" rx="112" fill="#0b1b33" />
      <path
        d="M128 368V240a128 128 0 0 1 256 0v128"
        fill="none"
        stroke="#3b82f6"
        strokeWidth="40"
        strokeLinecap="round"
      />
      <path
        d="M192 368v-96a64 64 0 0 1 128 0v96"
        fill="none"
        stroke="#93c5fd"
        strokeWidth="28"
        strokeLinecap="round"
      />
      <path d="M104 408h304" fill="none" stroke="#e2e8f0" strokeWidth="24" strokeLinecap="round" />
    </svg>
  );
}
