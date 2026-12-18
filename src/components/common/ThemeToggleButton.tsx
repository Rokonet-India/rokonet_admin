import React from "react";
import { useTheme } from "../../context/ThemeContext";

export const ThemeToggleButton: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";

  return (
    <button
      className="icon-btn"
      onClick={toggleTheme}
      aria-label={dark ? "Light theme" : "Semi-dark theme"}
      title={dark ? "Switch to light" : "Switch to semi-dark"}
    >
      <i className={`fa-solid ${dark ? "fa-sun" : "fa-moon"}`} />
    </button>
  );
};
