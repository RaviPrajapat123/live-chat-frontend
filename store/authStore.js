import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const noopStorage = {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {}
};

const useAuthStore = create(
    persist(
        (set) => ({

            user: null,
            token: null,

            setAuth: ({ user, token }) =>
                set({ user, token }),

            setUser: (user) => set({ user }),

            patchUser: (patch) =>
                set((state) => ({
                    user: state.user ? { ...state.user, ...patch } : state.user
                })),

            setToken: (token) => set({ token }),

            logout: () =>
                set({ user: null, token: null })
        }),
        {
            name: "auth-storage",
            storage: createJSONStorage(() =>
                typeof window === "undefined"
                    ? noopStorage
                    : localStorage
            ),
            partialize: (state) => ({
                user: state.user,
                token: state.token
            })
        }
    )
);

export default useAuthStore;
