import { useEffect, useState } from "react";
import {
  ThemeProviderContext,
  type Theme,
} from "@/components/theme-context";

type ThemeProviderProps = {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
};

export function ThemeProvider({
  children,
  defaultTheme = "dark",
  storageKey = "joule-ui-theme",
  ...props
}: ThemeProviderProps) {
  // A stored "system" value from the old three-way toggle falls back
  // to the dark default; only "dark" and "light" are honoured now.
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof localStorage === "undefined") return defaultTheme;
    const stored = localStorage.getItem(storageKey);
    return stored === "light" || stored === "dark" ? stored : defaultTheme;
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}
