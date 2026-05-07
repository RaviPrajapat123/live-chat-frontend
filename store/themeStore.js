import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const noopStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
};

const applyTheme = (theme) => {

    if (typeof document === "undefined") return;

    const root = document.documentElement;
    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            window.matchMedia(
                "(prefers-color-scheme: dark)"
            ).matches);

    root.classList.toggle("dark", isDark);
};

const useThemeStore = create(
    persist(
        (set) => ({

            theme: "system",

            setTheme: (theme) => {
                applyTheme(theme);
                set({ theme });
            },

            cycleTheme: () =>
                set((state) => {
                    const next =
                        state.theme === "light"
                            ? "dark"
                            : state.theme === "dark"
                            ? "system"
                            : "light";
                    applyTheme(next);
                    return { theme: next };
                }),

            initTheme: () => {
                const t =
                    typeof window !== "undefined"
                        ? localStorage.getItem("theme-storage")
                        : null;
                let parsed = "system";
                try {
                    parsed = t
                        ? JSON.parse(t).state.theme || "system"
                        : "system";
                } catch {
                    parsed = "system";
                }
                applyTheme(parsed);
                set({ theme: parsed });
            }
        }),
        {
            name: "theme-storage",
            storage: createJSONStorage(() =>
                typeof window === "undefined"
                    ? noopStorage
                    : localStorage
            )
        }
    )
);

export default useThemeStore;
