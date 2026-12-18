import React from "react";

type BadgeVariant = "light" | "solid";
type BadgeSize = "sm" | "md";
type BadgeColor = "primary" | "success" | "error" | "warning" | "info" | "light" | "dark";

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  color?: BadgeColor;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  children: React.ReactNode;
}

// Algova pills: tinted fill + inset ring of the same hue.
const LIGHT: Record<BadgeColor, string> = {
  primary: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-500/30",
  success: "bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30",
  error: "bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30",
  warning: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30",
  info: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:ring-sky-500/30",
  light: "bg-slate-100 text-slate-600 ring-slate-200 dark:bg-white/5 dark:text-slate-300 dark:ring-white/10",
  dark: "bg-slate-600 text-white ring-slate-600",
};
const SOLID: Record<BadgeColor, string> = {
  primary: "bg-violet-600 text-white ring-violet-600",
  success: "bg-emerald-600 text-white ring-emerald-600",
  error: "bg-rose-600 text-white ring-rose-600",
  warning: "bg-amber-500 text-white ring-amber-500",
  info: "bg-sky-500 text-white ring-sky-500",
  light: "bg-slate-400 text-white ring-slate-400",
  dark: "bg-slate-700 text-white ring-slate-700",
};

const Badge: React.FC<BadgeProps> = ({ variant = "light", color = "primary", size = "md", startIcon, endIcon, children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full px-2 leading-5 font-medium whitespace-nowrap ring-1 ring-inset ${
      size === "sm" ? "text-xs" : "text-[13px]"
    } ${(variant === "solid" ? SOLID : LIGHT)[color]}`}
  >
    {startIcon}
    {children}
    {endIcon}
  </span>
);

export default Badge;
