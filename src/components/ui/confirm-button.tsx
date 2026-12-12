"use client";

import type { ButtonHTMLAttributes } from "react";
import { buttonStyles } from "./button";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg" | "icon";

export function ConfirmButton({
  children,
  message,
  variant = "danger",
  size = "sm",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  message: string;
  variant?: Variant;
  size?: Size;
}) {
  return (
    <button
      type="submit"
      className={buttonStyles({ variant, size, className })}
      onClick={(event) => {
        if (!window.confirm(message)) {
          event.preventDefault();
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
}
