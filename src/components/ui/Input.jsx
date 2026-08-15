import { forwardRef, useState } from "react";

const Input = forwardRef(function Input(
  { label, error, hint, type = "text", className = "", id, ...props },
  ref
) {
  const [show, setShow] = useState(false);
  const inputId = id || label?.replace(/\s+/g, "-").toLowerCase();
  const isPassword = type === "password";

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="text-[11px] font-semibold uppercase tracking-wide text-ink/45">
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          ref={ref}
          type={isPassword && show ? "text" : type}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-lg border bg-paper/40 px-4 py-3 text-sm text-ink placeholder:text-ink/30
            transition-colors duration-150 outline-none
            ${error ? "border-coral-400 focus:border-coral-500 bg-coral-50/30" : "border-ink/10 focus:border-thread-600 focus:bg-white"}
            ${isPassword ? "pl-11" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow((s) => !s)}
            tabIndex={-1}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35 hover:text-ink/65 text-xs font-medium"
          >
            {show ? "إخفاء" : "إظهار"}
          </button>
        )}
      </div>
      {error ? (
        <span className="text-xs text-coral-600">{error}</span>
      ) : hint ? (
        <span className="text-xs text-ink/35">{hint}</span>
      ) : null}
    </div>
  );
});

export default Input;
