import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  block?: boolean;
};

export function Button({ variant = "primary", block, className = "", ...props }: ButtonProps) {
  return <button className={`btn btn-${variant}${block ? " btn-block" : ""} ${className}`} {...props} />;
}
