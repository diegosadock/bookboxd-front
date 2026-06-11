import type { TextareaHTMLAttributes } from "react";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label?: string;
  maxCount?: number;
};

export function Textarea({ label, maxCount, value, ...props }: TextareaProps) {
  const length = typeof value === "string" ? value.length : 0;
  return (
    <label className="field">
      {label && <span>{label}</span>}
      <div className="textarea-shell">
        <textarea value={value} {...props} />
        {maxCount && <small>{length}/{maxCount}</small>}
      </div>
    </label>
  );
}
