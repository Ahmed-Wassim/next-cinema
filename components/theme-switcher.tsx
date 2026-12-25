"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette, X } from "lucide-react";

type ThemeKey = "luxe" | "garnet" | "evergreen" | "silver";

type Theme = {
  name: string;
  key: ThemeKey;
  swatches: [string, string];
};

const themes: Theme[] = [
  { name: "Velvet Room", key: "luxe", swatches: ["#211e2a", "#ef8a6e"] },
  { name: "Blue Hour", key: "garnet", swatches: ["#19283b", "#79cad8"] },
  { name: "Cypress", key: "evergreen", swatches: ["#1c2d27", "#afd59a"] },
  { name: "Matinee Paper", key: "silver", swatches: ["#fbf8f1", "#8d4350"] },
];

const STORAGE_KEY = "cinemaTheme";
const THEME_CHANGE_EVENT = "cinema-theme-change";

const panelTransition = {
  type: "spring",
  stiffness: 300,
  damping: 25,
} as const;

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme.key;
  root.classList.toggle("dark", theme.key !== "silver");
}

function getThemeByKey(key?: string | null): Theme | undefined {
  const migratedKey =
    key === "classic" ? "garnet" : key === "neon" ? "evergreen" : key === "light" ? "silver" : key;
  return themes.find((theme) => theme.key === migratedKey);
}

function subscribe(onStoreChange: () => void) {
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    applyTheme(getThemeByKey(event.newValue) ?? themes[0]);
    onStoreChange();
  };

  window.addEventListener("storage", handleStorage);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

function getThemeKeySnapshot() {
  return getThemeByKey(document.documentElement.dataset.theme)?.key ?? themes[0].key;
}

function getThemeKeyServerSnapshot() {
  return themes[0].key;
}

export default function ThemeSwitcher() {
  const [isExpanded, setIsExpanded] = useState(false);
  const activeThemeKey = useSyncExternalStore(
    subscribe,
    getThemeKeySnapshot,
    getThemeKeyServerSnapshot,
  );
  const activeTheme = getThemeByKey(activeThemeKey) ?? themes[0];

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem(STORAGE_KEY);
      const theme = getThemeByKey(savedTheme) ?? themes[0];
      applyTheme(theme);
      window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
    } catch (error) {
      console.error("Could not restore the saved color palette.", error);
    }
  }, []);

  const handleSelect = (theme: Theme) => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(STORAGE_KEY, theme.key);
    } catch (error) {
      console.error("Could not save the selected color palette.", error);
    }
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3">
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            id="cinema-palette-options"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={panelTransition}
            className="pointer-events-auto flex w-[min(18rem,calc(100vw-2.5rem))] flex-col gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] p-3 shadow-[var(--card-shadow)]"
            role="group"
            aria-label="Choose a color palette"
          >
            <div className="mb-2 border-b border-[var(--border)] px-2 pb-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                Color palette
              </p>
              <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                Choose a look for the whole cinema.
              </p>
            </div>
            {themes.map((theme) => {
              const isActive = theme.key === activeTheme.key;
              return (
                <button
                  key={theme.key}
                  onClick={() => handleSelect(theme)}
                  aria-pressed={isActive}
                  className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2.5 text-left transition-colors hover:bg-[var(--accent-soft)] ${
                    isActive ? "bg-[var(--accent-soft)]" : ""
                  }`}
                >
                  <span
                    className="h-7 w-7 shrink-0 rounded-sm border border-[var(--border)]"
                    style={{
                      background: `linear-gradient(135deg, ${theme.swatches[0]} 0 52%, ${theme.swatches[1]} 52% 100%)`,
                    }}
                  />
                  <span
                    className={`flex-1 text-sm font-medium ${
                      isActive
                        ? "text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {theme.name}
                  </span>
                  {isActive && (
                    <Check
                      className="h-4 w-4 text-[var(--accent)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={() => setIsExpanded((expanded) => !expanded)}
        className="pointer-events-auto inline-flex h-11 items-center gap-2.5 rounded-full border border-[var(--panel-border)] bg-[var(--bg-secondary)] px-3.5 text-[var(--text-primary)] shadow-[var(--card-shadow)] transition-colors hover:border-[var(--accent)]"
        aria-label="Choose a color palette"
        aria-expanded={isExpanded}
        aria-controls="cinema-palette-options"
        aria-haspopup="true"
      >
        <span
          className="h-3 w-3 rounded-full"
          style={{ backgroundColor: activeTheme.swatches[1] }}
        />
        <span className="text-xs font-medium">{activeTheme.name}</span>
        {isExpanded ? (
          <X className="h-4 w-4 text-[var(--text-muted)]" aria-hidden="true" />
        ) : (
          <Palette
            className="h-4 w-4 text-[var(--accent)]"
            aria-hidden="true"
          />
        )}
      </motion.button>
    </div>
  );
}
