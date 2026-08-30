export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className="site-logo"
      aria-label={compact ? "Mobitron" : undefined}
    >
      MOBITR<span className="site-logo-mark">O</span>N
    </span>
  );
}
