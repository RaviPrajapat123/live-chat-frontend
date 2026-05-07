"use client";

import { useMemo, useState } from "react";
import SidebarHeader from "./SidebarHeader";
import ChatListItem from "./ChatListItem";
import UsersPanel from "./UsersPanel";
import CreateGroupModal from "@/components/modals/CreateGroupModal";
import useAuthStore from "@/store/authStore";
import useChatStore from "@/store/chatStore";

const Sidebar = () => {

    const user = useAuthStore((s) => s.user);

    const chats = useChatStore((s) => s.chats);
    const activeChatId = useChatStore((s) => s.activeChatId);
    const onlineUsers = useChatStore((s) => s.onlineUsers);
    const unreadCounts = useChatStore((s) => s.unreadCounts);
    const typingUsers = useChatStore((s) => s.typingUsers);
    const setActiveChatId = useChatStore((s) => s.setActiveChatId);

    const [tab, setTab] = useState("chats");
    const [search, setSearch] = useState("");
    const [groupModalOpen, setGroupModalOpen] = useState(false);

    const filteredChats = useMemo(() => {

        const q = search.trim().toLowerCase();
        if (!q) return chats;

        return chats.filter((c) => {

            if (c.isGroup) {
                return c.groupName?.toLowerCase().includes(q);
            }
            const partner = c.members?.find(
                (m) => m._id !== user?._id
            );
            return (
                partner?.name?.toLowerCase().includes(q) ||
                partner?.email?.toLowerCase().includes(q)
            );
        });
    }, [chats, search, user?._id]);

    const totalUnread = useMemo(
        () =>
            Object.values(unreadCounts).reduce(
                (a, b) => a + (b || 0),
                0
            ),
        [unreadCounts]
    );

    if (!user) return null;

    return (
        <aside className="flex h-full min-h-0 w-full max-w-none flex-col border-r border-slate-200 bg-white/70 backdrop-blur dark:border-slate-800 dark:bg-slate-900/70 md:max-w-xs">

            <SidebarHeader />

            <div className="flex border-b border-slate-200 dark:border-slate-800">
                <TabButton
                    active={tab === "chats"}
                    onClick={() => setTab("chats")}
                    badge={totalUnread}
                >
                    Chats
                </TabButton>
                <TabButton
                    active={tab === "people"}
                    onClick={() => setTab("people")}
                >
                    People
                </TabButton>
            </div>

            {tab === "chats" && (
                <>
                    <div className="px-3 py-2">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search conversations"
                            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500"
                        />
                    </div>
                    <div className="flex-1 overflow-y-auto scrollbar-thin">
                        {filteredChats.length === 0 ? (
                            <div className="p-6 text-center">
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    No conversations yet.
                                </p>
                                <button
                                    onClick={() => setTab("people")}
                                    className="mt-3 text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700"
                                >
                                    Start a new chat →
                                </button>
                            </div>
                        ) : (
                            <ul>
                                {filteredChats.map((chat) => {
                                    const partner = !chat.isGroup
                                        ? chat.members?.find(
                                            (m) => m._id !== user._id
                                        )
                                        : null;
                                    const isOnline =
                                        partner &&
                                        onlineUsers.includes(partner._id);
                                    const typingForChat =
                                        typingUsers[chat._id];
                                    return (
                                        <ChatListItem
                                            key={chat._id}
                                            chat={chat}
                                            currentUserId={user._id}
                                            isActive={
                                                activeChatId === chat._id
                                            }
                                            isOnline={isOnline}
                                            unread={
                                                unreadCounts[chat._id] || 0
                                            }
                                            isTyping={!!typingForChat}
                                            onClick={() =>
                                                setActiveChatId(chat._id)
                                            }
                                        />
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </>
            )}

            {tab === "people" && (
                <UsersPanel
                    onSelected={() => setTab("chats")}
                    onCreateGroup={() => setGroupModalOpen(true)}
                />
            )}

            {groupModalOpen && (
                <CreateGroupModal
                    onClose={() => setGroupModalOpen(false)}
                    onCreated={() => {
                        setGroupModalOpen(false);
                        setTab("chats");
                    }}
                />
            )}
        </aside>
    );
};

const TabButton = ({ active, onClick, badge, children }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
            active
                ? "text-indigo-700 dark:text-indigo-300 border-b-2 border-indigo-600"
                : "text-slate-500 dark:text-slate-400 border-b-2 border-transparent hover:text-slate-700 dark:hover:text-slate-200"
        }`}
    >
        {children}
        {badge > 0 && (
            <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-indigo-600 text-[10px] text-white">
                {badge > 99 ? "99+" : badge}
            </span>
        )}
    </button>
);

export default Sidebar;
