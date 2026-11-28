export function OrnamentalDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 my-6 ${className}`} aria-hidden="true">
      <div className="h-[1px] w-16 sm:w-24 bg-gradient-to-r from-transparent to-[#C59B43]/70" />
      <svg
        width="36"
        height="22"
        viewBox="0 0 36 22"
        fill="none"
        className="text-[#C59B43] shrink-0"
      >
        <path
          d="M18 2C19.6 6.5 22.8 9.2 27 11C22.8 12.8 19.6 15.5 18 20C16.4 15.5 13.2 12.8 9 11C13.2 9.2 16.4 6.5 18 2Z"
          stroke="currentColor"
          strokeWidth="1.2"
          fill="#7A232E"
          fillOpacity="0.12"
        />
        <circle cx="18" cy="11" r="2.2" fill="currentColor" />
        <circle cx="4" cy="11" r="1.3" fill="currentColor" fillOpacity="0.65" />
        <circle cx="32" cy="11" r="1.3" fill="currentColor" fillOpacity="0.65" />
      </svg>
      <div className="h-[1px] w-16 sm:w-24 bg-gradient-to-l from-transparent to-[#C59B43]/70" />
    </div>
  );
}

export function MandalaWatermark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <circle cx="100" cy="100" r="94" stroke="currentColor" strokeWidth="0.6" strokeDasharray="3 4" />
      <circle cx="100" cy="100" r="76" stroke="currentColor" strokeWidth="0.7" />
      <circle cx="100" cy="100" r="54" stroke="currentColor" strokeWidth="0.6" />
      <circle cx="100" cy="100" r="24" stroke="currentColor" strokeWidth="0.7" />
      {Array.from({ length: 12 }).map((_, i) => {
        const angle = (i * 30 * Math.PI) / 180;
        const x1 = 100 + Math.cos(angle) * 24;
        const y1 = 100 + Math.sin(angle) * 24;
        const x2 = 100 + Math.cos(angle) * 92;
        const y2 = 100 + Math.sin(angle) * 92;
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="currentColor" strokeWidth="0.5" />
            <circle
              cx={100 + Math.cos(angle) * 65}
              cy={100 + Math.sin(angle) * 65}
              r="3.5"
              stroke="currentColor"
              strokeWidth="0.6"
            />
          </g>
        );
      })}
    </svg>
  );
}

export function BrassDiyaIcon({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      {/* Flame */}
      <path
        d="M24 7C26.5 11.5 28 14.5 28 17.5C28 20 26.2 22 24 22C21.8 22 20 20 20 17.5C20 14.5 21.5 11.5 24 7Z"
        fill="#E49B38"
      />
      <path
        d="M24 12C25.2 14.5 25.8 16 25.8 17.5C25.8 18.8 25 19.8 24 19.8C23 19.8 22.2 18.8 22.2 17.5C22.2 16 22.8 14.5 24 12Z"
        fill="#FFF3C4"
      />
      {/* Brass bowl */}
      <path
        d="M9 26C12 33 17.5 36.5 24 36.5C30.5 36.5 36 33 39 26H9Z"
        fill="#C59B43"
        fillOpacity="0.22"
        stroke="#C59B43"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M17 40H31"
        stroke="#C59B43"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CornerPaisley({
  className = '',
  flipX = false,
  flipY = false,
}: {
  className?: string;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const transform = `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      style={{ transform }}
      aria-hidden="true"
    >
      <path
        d="M6 54V16C6 10.477 10.477 6 16 6H54"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M12 42V18C12 14.686 14.686 12 18 12H42"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.65"
      />
      <circle cx="18" cy="18" r="2.2" fill="currentColor" />
    </svg>
  );
}
