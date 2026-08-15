// The brand mark: a literal pulse/heartbeat waveform — ties directly to
// the product name instead of an abstract shape.
export default function PulseMark({ size = 36, className = "" }) {
  return (
    <div
      className={`rounded-lg bg-ink flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 32 32" width={size * 0.62} height={size * 0.62} fill="none">
        <path
          d="M2 16h5l2.5-9 5 18 3-13 2 4h10.5"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-thread-400"
        />
      </svg>
    </div>
  );
}
