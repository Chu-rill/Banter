"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import {
  Sun,
  Moon,
  Monitor,
  Eye,
  Type,
  Zap,
  Check,
  RotateCcw,
  Contrast,
} from "lucide-react";
import * as Switch from "@radix-ui/react-switch";
import { Modal } from "@/components/ui/Modal";
import { Button } from "./Button";
import { cn } from "@/lib/utils";

interface ThemeCustomizerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ThemeCustomizer({
  isOpen,
  onClose,
}: ThemeCustomizerProps) {
  const { theme, setTheme } = useTheme();
  const [fontSize, setFontSize] = useState("base");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [highContrast, setHighContrast] = useState(false);

  // Load preferences from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedFontSize = localStorage.getItem("banter-font-size") || "base";
      const savedReducedMotion =
        localStorage.getItem("banter-reduced-motion") === "true";
      const savedHighContrast =
        localStorage.getItem("banter-high-contrast") === "true";

      setFontSize(savedFontSize);
      setReducedMotion(savedReducedMotion);
      setHighContrast(savedHighContrast);

      // Apply settings
      applyFontSize(savedFontSize);
      applyReducedMotion(savedReducedMotion);
      applyHighContrast(savedHighContrast);
      // Colour schemes were retired with the Phone-in Show world: clear
      // anything an earlier version left on <html> or in storage.
      const root = document.documentElement;
      delete root.dataset.scheme;
      root.style.removeProperty("--primary");
      root.style.removeProperty("--accent");
      localStorage.removeItem("banter-color-scheme");
    }
  }, []);

  const applyFontSize = (size: string) => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove(
        "text-sm",
        "text-base",
        "text-lg",
        "text-xl"
      );
      if (size !== "base") {
        document.documentElement.classList.add(`text-${size}`);
      }
      localStorage.setItem("banter-font-size", size);
    }
  };

  const applyReducedMotion = (enabled: boolean) => {
    if (typeof document !== "undefined") {
      if (enabled) {
        document.documentElement.classList.add("motion-reduce");
      } else {
        document.documentElement.classList.remove("motion-reduce");
      }
      localStorage.setItem("banter-reduced-motion", enabled.toString());
    }
  };

  const applyHighContrast = (enabled: boolean) => {
    if (typeof document !== "undefined") {
      if (enabled) {
        document.documentElement.classList.add("high-contrast");
      } else {
        document.documentElement.classList.remove("high-contrast");
      }
      localStorage.setItem("banter-high-contrast", enabled.toString());
    }
  };

  const handleFontSizeChange = (size: string) => {
    setFontSize(size);
    applyFontSize(size);
  };

  const handleReducedMotionChange = (enabled: boolean) => {
    setReducedMotion(enabled);
    applyReducedMotion(enabled);
  };

  const handleHighContrastChange = (enabled: boolean) => {
    setHighContrast(enabled);
    applyHighContrast(enabled);
  };

  const resetToDefaults = () => {
    handleFontSizeChange("base");
    handleReducedMotionChange(false);
    handleHighContrastChange(false);
    setTheme("system");
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title="Appearance & accessibility"
      description="Theme, contrast and motion"
      size="sm"
      footer={
        <Button onClick={resetToDefaults} variant="ghost" className="gap-2">
          <RotateCcw className="size-4" aria-hidden="true" />
          Reset to defaults
        </Button>
      }
    >
        <div className="space-y-8">
          {/* Theme Mode */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground flex items-center">
              <Monitor className="w-4 h-4 mr-2" />
              Theme Mode
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "light", label: "Light", icon: Sun },
                { value: "dark", label: "Dark", icon: Moon },
                { value: "system", label: "System", icon: Monitor },
              ].map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setTheme(value)}
                  className={cn(
                    "p-3 border rounded-lg text-center transition-all hover:border-ring",
                    theme === value
                      ? "border-ring bg-accent"
                      : "border-border"
                  )}
                  aria-pressed={theme === value}
                >
                  <Icon className="w-5 h-5 mx-auto mb-1" />
                  <span className="text-xs font-medium">{label}</span>
                  {theme === value && (
                    <Check className="w-3 h-3 mx-auto mt-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Font Size */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground flex items-center">
              <Type className="w-4 h-4 mr-2" />
              Font Size
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {[
                { value: "sm", label: "Small" },
                { value: "base", label: "Normal" },
                { value: "lg", label: "Large" },
                { value: "xl", label: "Extra Large" },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  onClick={() => handleFontSizeChange(value)}
                  className={cn(
                    "p-2 border rounded text-center transition-all hover:border-ring",
                    fontSize === value
                      ? "border-ring bg-accent"
                      : "border-border"
                  )}
                  aria-pressed={fontSize === value}
                >
                  <span className={cn("text-xs font-medium", `text-${value}`)}>
                    Aa
                  </span>
                  <div className="text-[10px] mt-1">{label}</div>
                  {fontSize === value && (
                    <Check className="w-3 h-3 mx-auto mt-1" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Accessibility Options */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-foreground flex items-center">
              <Eye className="w-4 h-4 mr-2" />
              Accessibility
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="high-contrast-switch" className="flex items-center cursor-pointer">
                  <Contrast className="w-4 h-4 mr-2 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium">High contrast</div>
                    <div id="high-contrast-desc" className="text-xs text-muted-foreground">
                      Improves text readability
                    </div>
                  </div>
                </label>
                <Switch.Root
                  id="high-contrast-switch"
                  checked={highContrast}
                  onCheckedChange={handleHighContrastChange}
                  aria-describedby="high-contrast-desc"
                  className="group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {/* Track drawn inside the button so the 44px touch-target
                      rule in accessibility.css enlarges the hit area only. */}
                  <span className="flex h-6 w-10 items-center rounded-full bg-input transition-colors group-data-[state=checked]:bg-primary">
                    <Switch.Thumb className="pointer-events-none block h-4 w-4 translate-x-1 rounded-full bg-muted-foreground shadow-sm transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground" />
                  </span>
                </Switch.Root>
              </div>

              <div className="flex items-center justify-between gap-4">
                <label htmlFor="reduced-motion-switch" className="flex items-center cursor-pointer">
                  <Zap className="w-4 h-4 mr-2 text-muted-foreground" aria-hidden="true" />
                  <div>
                    <div className="text-sm font-medium">Reduce motion</div>
                    <div id="reduced-motion-desc" className="text-xs text-muted-foreground">
                      Minimizes animations
                    </div>
                  </div>
                </label>
                <Switch.Root
                  id="reduced-motion-switch"
                  checked={reducedMotion}
                  onCheckedChange={handleReducedMotionChange}
                  aria-describedby="reduced-motion-desc"
                  className="group inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  {/* Track drawn inside the button so the 44px touch-target
                      rule in accessibility.css enlarges the hit area only. */}
                  <span className="flex h-6 w-10 items-center rounded-full bg-input transition-colors group-data-[state=checked]:bg-primary">
                    <Switch.Thumb className="pointer-events-none block h-4 w-4 translate-x-1 rounded-full bg-muted-foreground shadow-sm transition-transform data-[state=checked]:translate-x-5 data-[state=checked]:bg-primary-foreground" />
                  </span>
                </Switch.Root>
              </div>
            </div>
          </div>

        </div>
    </Modal>
  );
}
