/** Wordmark da maia. O traço segue a cor do texto; o ponto do "i" é sempre vermelhão. */
export default function Wordmark({ className }: { className?: string }) {
  return (
    <svg className={`wordmark${className ? ` ${className}` : ""}`} viewBox="0 0 935 269" role="img" aria-label="maia">
      <g fill="none" stroke="currentColor" strokeWidth="31">
        <path d="M15.5 158a75.5 76.5 0 0 1 151 0a75 76.5 0 0 1 150 0" />
        <ellipse cx="482.5" cy="166.5" rx="89" ry="87" />
        <ellipse cx="830.5" cy="166.5" rx="89" ry="87" />
      </g>
      <g fill="currentColor">
        <rect x="0" y="148" width="31" height="117" rx="9" />
        <rect x="151" y="148" width="31" height="117" rx="9" />
        <rect x="301" y="148" width="31" height="117" rx="9" />
        <rect x="556" y="156" width="31" height="109" rx="9" />
        <rect x="645" y="68" width="31" height="197" rx="9" />
        <rect x="904" y="156" width="31" height="109" rx="9" />
      </g>
      <circle className="wordmarkPonto" cx="660.5" cy="22" r="22" />
    </svg>
  );
}
