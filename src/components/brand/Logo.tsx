export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="site-logo" aria-label={compact ? "Mobitron" : undefined}>
      <svg
        className="site-logo-symbol"
        viewBox="0 0 310 160"
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M11 0H84C90 0 94 3 98 9L155 95L212 9C216 3 220 0 226 0H299Q310 0 310 11V160H259V61H238L190 137C187 142 183 145 177 145H133C127 145 123 142 120 137L72 61H51V160H0V11Q0 0 11 0Z" />
      </svg>
      <span className="site-logo-type">MOBITRON</span>
    </span>
  );
}
