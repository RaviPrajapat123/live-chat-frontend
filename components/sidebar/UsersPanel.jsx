"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import api from "@/services/api";
import Avatar from "@/components/ui/Avatar";
import useChatStore from "@/store/chatStore";

const UsersPanel = ({
    onSelected,
    onCreateGroup
}) => {

    const users = useChatStore((s) => s.users);
    const onlineUsers = useChatStore((s) => s.onlineUsers);
    const upsertChat = useChatStore((s) => s.upsertChat);
    const setActiveChatId = useChatStore((s) => s.setActiveChatId);

    const [search, setSearch] = useState("");

    const filteredUsers = useMemo(() => {

        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                u.name?.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q)
        );
    }, [users, search]);

    const startChat = async (otherUser) => {

        try {
            const { data } = await api.post("/api/chat/create", {
                receiverId: otherUser._id
            });
            upsertChat(data);
            setActiveChatId(data._id);
            onSelected?.();
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Failed to start chat"
            );
        }
    };

    return (
        <div className="flex-1 flex flex-col overflow-hidden">

            <div className="px-3 pb-2 flex flex-col gap-2">
                <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search by name or email"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
                <button
                    type="button"
                    onClick={onCreateGroup}
                    className="flex items-center justify-center gap-2 py-2 text-xs font-semibold text-white bg-gradient-to-r from-fuchsia-500 to-pink-600 rounded-lg shadow hover:shadow-md transition"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4"
                    >
                        <path d="M16 11c1.66 0 3-1.34 3-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3zm-8 0c1.66 0 3-1.34 3-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5C15 14.17 10.33 13 8 13z" />
                    </svg>
                    Create new group
                </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin">
                {filteredUsers.length === 0 ? (
                    <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-8">
                        No users found
                    </p>
                ) : (
                    <ul>
                        {filteredUsers.map((u) => (
                            <li
                                key={u._id}
                                onClick={() => startChat(u)}
                                className="flex items-center gap-3 px-4 py-3 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 cursor-pointer transition"
                            >
                                <Avatar
                                    name={u.name}
                                    src={u.avatar}
                                    online={onlineUsers.includes(u._id)}
                                    size="sm"
                                />
                                <div className="min-w-0">
                                    <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                        {u.name}
                                    </p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                        {u.email}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default UsersPanel;
