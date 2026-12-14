export function CompanyMark({ code }: { code: string }) {
  return (
    <span
      className="font-mono-meta inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-[2px] text-[9.5px] font-medium tracking-[-0.02em]"
      style={{
        backgroundColor: "var(--accent-soft)",
        border: "1px solid var(--accent-border)",
        color: "var(--accent)",
      }}
      aria-hidden="true"
    >
      {code}
    </span>
  );
}

export function GlobeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
      <circle cx="8" cy="8" r="6" />
      <ellipse cx="8" cy="8" rx="2.7" ry="6" />
      <path d="M2.3 8h11.4" />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 1.3a6.7 6.7 0 0 0-2.12 13.06c.33.06.45-.14.45-.32v-1.2c-1.85.4-2.24-.78-2.24-.78-.3-.77-.74-.97-.74-.97-.6-.42.05-.41.05-.41.67.05 1.02.69 1.02.69.6 1.02 1.56.73 1.94.56.06-.43.23-.73.42-.9-1.48-.17-3.03-.74-3.03-3.28 0-.73.26-1.32.68-1.78-.07-.17-.3-.85.07-1.77 0 0 .56-.18 1.84.68a6.4 6.4 0 0 1 3.35 0c1.28-.86 1.84-.68 1.84-.68.37.92.14 1.6.07 1.77.42.46.68 1.05.68 1.78 0 2.55-1.56 3.1-3.04 3.27.24.21.45.61.45 1.24v1.84c0 .18.12.39.46.32A6.7 6.7 0 0 0 8 1.3Z" />
    </svg>
  );
}

export function XIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M12.6 1.5h2.25l-4.92 5.62 5.79 7.38h-4.53l-3.55-4.64-4.06 4.64H1.33l5.26-6.01L1.03 1.5h4.65l3.21 4.24L12.6 1.5Zm-.79 11.7h1.25L4.98 2.75H3.64L11.81 13.2Z" />
    </svg>
  );
}

export function LinkedInIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M3.4 2a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8ZM2.2 6h2.4v8H2.2V6Zm3.9 0h2.3v1.1h.03c.32-.6 1.1-1.24 2.27-1.24 2.43 0 2.88 1.6 2.88 3.68V14h-2.4v-3.95c0-.94-.02-2.15-1.31-2.15-1.31 0-1.51 1.03-1.51 2.08V14H6.1V6Z" />
    </svg>
  );
}

export function CodeIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3.5l-2 9" />
    </svg>
  );
}

export function MailIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="3.5" width="12" height="9" rx="1.2" />
      <path d="m2.5 4.2 5.5 4.3 5.5-4.3" />
    </svg>
  );
}
