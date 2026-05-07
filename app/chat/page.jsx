"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";
import useChatStore from "@/store/chatStore";
import { cn } from "@/lib/utils";
import useHydrated from "@/hooks/useHydrated";
import useChatSocket from "@/hooks/useChatSocket";
import Sidebar from "@/components/sidebar/Sidebar";
import ChatWindow from "@/components/chat/ChatWindow";
import Spinner from "@/components/ui/Spinner";

export default function ChatPage() {

    const router = useRouter();
    const hydrated = useHydrated();
    const user = useAuthStore((s) => s.user);
    const token = useAuthStore((s) => s.token);
    const setChats = useChatStore((s) => s.setChats);
    const setUsers = useChatStore((s) => s.setUsers);
    const activeChatId = useChatStore((s) => s.activeChatId);

    useChatSocket();

    useEffect(() => {

        if (!hydrated) return;
        if (!token || !user) {
            router.replace("/");
        }
    }, [hydrated, token, user, router]);

    useEffect(() => {

        if (!token) return;

        let cancelled = false;

        const loadAll = async () => {

            try {
                const [chatsRes, usersRes] = await Promise.all([
                    api.get("/api/chat"),
                    api.get("/api/auth/users")
                ]);
                if (cancelled) return;
                setChats(chatsRes.data || []);
                setUsers(usersRes.data || []);
            } catch (err) {
                if (cancelled) return;
                toast.error(
                    err?.response?.data?.message ||
                        "Failed to load conversations"
                );
            }
        };

        loadAll();

        return () => {
            cancelled = true;
        };
    }, [token, setChats, setUsers]);

    if (!hydrated || !user) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
                <Spinner label="Loading…" />
            </div>
        );
    }

    return (
        <div
            className={cn(
                "h-[100dvh] min-h-0 w-full flex bg-slate-50 dark:bg-slate-950",
                "text-slate-900 dark:text-slate-100",
                "flex-col md:flex-row"
            )}
        >
            <div
                className={cn(
                    "flex min-h-0 flex-col border-slate-200 dark:border-slate-800",
                    "md:h-full md:w-full md:max-w-xs md:shrink-0 md:border-r",
                    activeChatId ? "hidden md:flex" : "flex flex-1 md:flex-none"
                )}
            >
                <Sidebar />
            </div>
            <div
                className={cn(
                    "flex min-h-0 min-w-0 flex-1 flex-col",
                    activeChatId ? "flex" : "hidden md:flex"
                )}
            >
                <ChatWindow />
            </div>
        </div>
    );
}
