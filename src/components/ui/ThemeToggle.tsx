import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/theme-context";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  return (
    <Button
      // FE-36: a ghost button with a focus-visible ring only, so no
      // outline stays around the toggle after a tap on a phone.
      variant="ghost"
      size="icon"
      className="h-7 w-7 rounded-none bg-transparent"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
    >
      {/* Sun: visible in light mode, hides in dark */}
      <Sun className="h-3.5 w-3.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
      {/* Moon: hidden in light mode, visible in dark */}
      <Moon className="absolute h-3.5 w-3.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
