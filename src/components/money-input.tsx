"use client";

import { useState } from "react";
import { formatCentsForInput, parseMoneyToCents } from "@/lib/money";
import { cn } from "@/lib/utils";

export function MoneyInput({
  name,
  label,
  defaultValueCents,
  placeholder = "0,00",
  required,
  className,
  onValueChange,
  autoFocus,
}: {
  name: string;
  label?: string;
  defaultValueCents?: number;
  placeholder?: string;
  required?: boolean;
  className?: string;
  onValueChange?: (value: string) => void;
  autoFocus?: boolean;
}) {
  const [text, setText] = useState(
    defaultValueCents && defaultValueCents > 0 ? formatCentsForInput(defaultValueCents) : "",
  );

  const handleChange = (value: string) => {
    setText(value);
    onValueChange?.(value);
  };

  const handleBlur = () => {
    const cents = parseMoneyToCents(text);
    if (cents !== null) {
      const formatted = formatCentsForInput(cents);
      setText(formatted);
      onValueChange?.(formatted);
    }
  };

  return (
    <div className={className}>
      {label ? (
        <label htmlFor={name} className="mb-1.5 block text-sm font-medium">
          {label}
        </label>
      ) : null}
      <div className="relative">
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-muted-foreground">
          $
        </span>
        <input
          id={name}
          name={name}
          value={text}
          onChange={(event) => handleChange(event.target.value)}
          onBlur={handleBlur}
          inputMode="decimal"
          autoComplete="off"
          autoFocus={autoFocus}
          placeholder={placeholder}
          required={required}
          className={cn(
            "flex h-13 w-full rounded-2xl border border-border bg-card pl-9 pr-4 text-lg font-semibold tabular text-foreground shadow-sm outline-none transition placeholder:font-normal placeholder:text-muted-foreground/60 focus:border-primary focus:ring-2 focus:ring-primary/15",
          )}
        />
      </div>
    </div>
  );
}
