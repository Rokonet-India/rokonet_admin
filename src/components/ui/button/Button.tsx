import React, { ReactNode } from "react";

interface ButtonProps {
  children: ReactNode;
  size?: "sm" | "md";
  variant?: "primary" | "outline";
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  size = "md",
  variant = "primary",
  startIcon,
  endIcon,
  onClick,
  type,
  className = "",
  disabled = false,
}) => (
  <button
    {...(type ? { type } : {})}
    className={`${variant === "primary" ? "btn-primary" : "btn-outline-gray"} ${size === "md" ? "px-4 py-1.5" : ""} ${className}`}
    onClick={onClick}
    disabled={disabled}
  >
    {startIcon}
    {children}
    {endIcon}
  </button>
);

export default Button;
