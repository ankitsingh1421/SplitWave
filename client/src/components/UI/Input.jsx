import { forwardRef } from "react";

const Input = forwardRef(function Input(
  { label, error, className = "", id, ...props },
  ref
) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="label">
          {label}
        </label>
      )}
      <input ref={ref} id={id} className={`input ${error ? "border-negative focus:ring-negative/40 focus:border-negative" : ""}`} {...props} />
      {error && <p className="mt-1 text-sm text-negative">{error}</p>}
    </div>
  );
});

export default Input;
