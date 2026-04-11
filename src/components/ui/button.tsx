"use client";

import * as React from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "secondary";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", style, ...props }, ref) => {
    const [isHovered, setIsHovered] = useState(false);

    const baseStyles: React.CSSProperties = {
      borderRadius: "var(--radius-button)",
      transition: "all 150ms ease",
      ...style
    };

    if (variant === "default") {
      baseStyles.background = isHovered ? "var(--btn-gradient-hover)" : "var(--btn-gradient)";
      baseStyles.color = "white";
      baseStyles.boxShadow = "var(--btn-shadow)";
      baseStyles.transform = isHovered ? "translateY(-1px)" : "none";
    } else {
      baseStyles.background = "var(--column)";
      baseStyles.color = "var(--foreground)";
    }

    return (
      <button
        className={cn(
          "inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-semibold h-10 px-4 py-2 disabled:pointer-events-none disabled:opacity-50",
          className
        )}
        style={baseStyles}
        ref={ref}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button };
