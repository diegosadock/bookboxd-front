import type { InputHTMLAttributes, ReactNode } from "react";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  icon?: ReactNode;
};

export function Input({ label, icon, className = "", ...props }: InputProps) {
  return (
    <label className="field">
      {label && <span>{label}</span>}
      <div className="input-shell">
        {icon && <span className="input-icon">{icon}</span>}
        <input className={className} {...props} />
      </div>
    </label>
  );
}
