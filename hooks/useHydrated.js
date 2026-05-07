"use client";

import { useSyncExternalStore } from "react";
import useAuthStore from "@/store/authStore";

const subscribe = (cb) =>
    useAuthStore.persist.onFinishHydration(cb);
const getSnapshot = () =>
    useAuthStore.persist.hasHydrated();
const getServerSnapshot = () => false;

const useHydrated = () =>
    useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );

export default useHydrated;
