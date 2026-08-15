const variants = {
  primary:
    "bg-ink text-paper hover:bg-ink/90 active:bg-ink/80 shadow-card disabled:bg-ink/30",
  secondary:
    "bg-thread-50 text-thread-800 hover:bg-thread-100 active:bg-thread-200 disabled:text-thread-300",
  coral:
    "bg-coral-500 text-white hover:bg-coral-600 active:bg-coral-700 shadow-card disabled:bg-coral-200",
  ghost:
    "bg-transparent text-ink/60 hover:bg-ink/5 active:bg-ink/10 disabled:text-ink/20",
  danger:
    "bg-transparent text-coral-600 hover:bg-coral-50 active:bg-coral-100 disabled:text-coral-200",
};

const sizes = {
  sm: "text-sm px-3 py-1.5 rounded-lg gap-1.5",
  md: "text-sm px-4 py-3 rounded-lg gap-2",
  lg: "text-base px-6 py-3.5 rounded-lg gap-2",
};

export default function Button({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all duration-150
        active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100
        ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z" />
        </svg>
      )}
      {children}
    </button>
  );
}
