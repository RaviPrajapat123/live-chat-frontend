"use client";

import Avatar from "@/components/ui/Avatar";
import useChatStore from "@/store/chatStore";
import {
    chatDisplayName,
    chatPartner
} from "@/lib/utils";

const ChatHeader = ({
    chat,
    currentUserId,
    onlineUsers,
    typingUser
}) => {

    const setActiveChatId = useChatStore((s) => s.setActiveChatId);

    const partner = chatPartner(chat, currentUserId);
    const displayName = chatDisplayName(chat, currentUserId);

    let subtitle;
    if (chat.isGroup) {
        if (typingUser) {
            subtitle = `${typingUser.name?.split(" ")[0] || "Someone"} is typing…`;
        } else {
            const onlineCount = chat.members?.filter(
                (m) =>
                    m._id !== currentUserId &&
                    onlineUsers.includes(m._id)
            ).length;
            subtitle = `${chat.members?.length || 0} members${
                onlineCount ? ` · ${onlineCount} online` : ""
            }`;
        }
    } else {
        if (typingUser) {
            subtitle = "typing…";
        } else if (
            partner &&
            onlineUsers.includes(partner._id)
        ) {
            subtitle = "Online";
        } else {
            subtitle = "Offline";
        }
    }

    return (
        <header className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white/80 px-3 py-2 backdrop-blur dark:border-slate-800 dark:bg-slate-900/80 sm:gap-3 sm:px-6 sm:py-3">
            <button
                type="button"
                className="md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                onClick={() => setActiveChatId(null)}
                aria-label="Back to chats"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                >
                    <polyline points="15 18 9 12 15 6" />
                </svg>
            </button>
            <Avatar
                name={chat.isGroup ? chat.groupName : partner?.name}
                src={chat.isGroup ? chat.groupImage : partner?.avatar}
                isGroup={chat.isGroup}
                online={
                    !chat.isGroup &&
                    partner &&
                    onlineUsers.includes(partner._id)
                }
                size="md"
            />
            <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-slate-800 dark:text-slate-100 truncate">
                    {displayName}
                </h2>
                <p
                    className={`text-xs truncate ${
                        typingUser
                            ? "text-indigo-600 dark:text-indigo-400 italic"
                            : "text-slate-500 dark:text-slate-400"
                    }`}
                >
                    {subtitle}
                </p>
            </div>
            {chat.isGroup && (
                <div className="flex -space-x-2">
                    {chat.members
                        ?.slice(0, 4)
                        .map((m) => (
                            <Avatar
                                key={m._id}
                                name={m.name}
                                src={m.avatar}
                                size="sm"
                                className="ring-2 ring-white dark:ring-slate-900 rounded-full"
                            />
                        ))}
                    {chat.members?.length > 4 && (
                        <span className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
                            +{chat.members.length - 4}
                        </span>
                    )}
                </div>
            )}
        </header>
    );
};

export default ChatHeader;
