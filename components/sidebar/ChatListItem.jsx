"use client";

import Avatar from "@/components/ui/Avatar";
import {
    chatDisplayName,
    chatPartner,
    formatRelative,
    truncate
} from "@/lib/utils";

const ChatListItem = ({
    chat,
    currentUserId,
    isActive,
    isOnline,
    unread,
    isTyping,
    onClick
}) => {

    const partner = chatPartner(chat, currentUserId);
    const displayName = chatDisplayName(chat, currentUserId);
    const last = chat.lastMessage;

    let preview;
    if (isTyping) {
        preview = (
            <span className="text-indigo-600 dark:text-indigo-400 italic">
                typing…
            </span>
        );
    } else if (last) {
        const senderName =
            typeof last.sender === "object"
                ? last.sender?.name
                : "";
        const isMine = senderName && last.sender?._id === currentUserId;
        const prefix = chat.isGroup
            ? `${isMine ? "You" : senderName?.split(" ")[0]}: `
            : "";
        preview = truncate(
            prefix +
                (last.deleted
                    ? "Message deleted"
                    : last.text ||
                      (last.image ? "📷 Photo" : "")),
            48
        );
    } else {
        preview = "Say hello 👋";
    }

    return (
        <li
            onClick={onClick}
            className={`flex items-center gap-3 px-4 py-3 cursor-pointer border-l-2 transition ${
                isActive
                    ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-600"
                    : "border-transparent hover:bg-slate-50 dark:hover:bg-slate-800/50"
            }`}
        >
            <Avatar
                name={chat.isGroup ? chat.groupName : partner?.name}
                src={chat.isGroup ? chat.groupImage : partner?.avatar}
                online={!chat.isGroup && isOnline}
                isGroup={chat.isGroup}
                size="md"
            />
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 truncate">
                        {displayName}
                    </p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 shrink-0">
                        {formatRelative(last?.createdAt || chat.updatedAt)}
                    </span>
                </div>
                <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {preview}
                    </p>
                    {unread > 0 && (
                        <span className="shrink-0 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1.5 rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                            {unread > 99 ? "99+" : unread}
                        </span>
                    )}
                </div>
            </div>
        </li>
    );
};

export default ChatListItem;
