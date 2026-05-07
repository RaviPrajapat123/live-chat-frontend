"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import Avatar from "@/components/ui/Avatar";
import api from "@/services/api";
import useChatStore from "@/store/chatStore";
import { cn, formatTime, truncate } from "@/lib/utils";

const QUICK_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "🙏"];

const TickIcon = ({ status }) => {

    const double = status === "delivered" || status === "read";
    const blue = status === "read";

    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 18 12"
            fill="none"
            className={cn(
                "h-3 w-3",
                blue ? "text-sky-300" : "text-indigo-200/90"
            )}
        >
        <path
            d="M1 6 4.5 9.5 11 3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        {double && (
            <path
                d="M6 6 9.5 9.5 16 3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        )}
    </svg>
    );
};

const MoreIcon = () => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-4 w-4"
    >
        <circle cx="5" cy="12" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="19" cy="12" r="2" />
    </svg>
);

const groupReactions = (reactions = []) => {

    const map = {};
    reactions.forEach((r) => {
        if (!map[r.emoji]) map[r.emoji] = [];
        map[r.emoji].push(r.user);
    });
    return map;
};

const MessageBubble = ({
    message,
    isMine,
    isGroup,
    showAvatar,
    showName,
    tickStatus,
    currentUserId
}) => {

    const setReplyDraft = useChatStore((s) => s.setReplyDraft);
    const setEditDraft = useChatStore((s) => s.setEditDraft);

    const [menuOpen, setMenuOpen] = useState(false);
    const [pickerOpen, setPickerOpen] = useState(false);
    const containerRef = useRef(null);

    useEffect(() => {

        const onClickOutside = (e) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(e.target)
            ) {
                setMenuOpen(false);
                setPickerOpen(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () =>
            document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const sender =
        typeof message.sender === "object"
            ? message.sender
            : null;

    const isDeleted = message.deleted;
    const reactionMap = groupReactions(message.reactions);
    const reactionEntries = Object.entries(reactionMap);

    const replyTo = message.replyTo;
    const replySender =
        replyTo && typeof replyTo.sender === "object"
            ? replyTo.sender
            : null;
    const replyIsMine = replySender?._id === currentUserId;

    const closeMenu = () => {
        setMenuOpen(false);
        setPickerOpen(false);
    };

    const onReply = () => {
        setReplyDraft(message);
        closeMenu();
    };

    const onEdit = () => {
        setEditDraft(message);
        closeMenu();
    };

    const onDelete = async () => {
        closeMenu();
        if (!confirm("Delete this message for everyone?")) return;
        try {
            await api.delete(`/api/message/${message._id}`);
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Could not delete"
            );
        }
    };

    const onReact = async (emoji) => {
        closeMenu();
        try {
            await api.post(`/api/message/${message._id}/react`, { emoji });
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Could not react"
            );
        }
    };

    return (
        <li
            ref={containerRef}
            className={cn(
                "group flex items-end gap-2 relative",
                isMine ? "justify-end" : "justify-start"
            )}
        >
            {!isMine && (
                <div className="w-8 shrink-0">
                    {showAvatar && (
                        <Avatar
                            name={sender?.name}
                            src={sender?.avatar}
                            size="sm"
                        />
                    )}
                </div>
            )}

            <div className="max-w-[75%] flex flex-col">

                {!isMine && isGroup && showName && (
                    <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 ml-1 mb-0.5">
                        {sender?.name}
                    </span>
                )}

                <div className="relative">
                    <div
                        className={cn(
                            "px-3.5 py-2 rounded-2xl text-sm shadow-sm",
                            isDeleted
                                ? "bg-slate-100 dark:bg-slate-800/60 text-slate-400 dark:text-slate-500 italic ring-1 ring-slate-200 dark:ring-slate-700"
                                : isMine
                                ? "bg-gradient-to-br from-indigo-600 to-violet-600 text-white rounded-br-sm"
                                : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 ring-1 ring-slate-200 dark:ring-slate-700 rounded-bl-sm"
                        )}
                    >
                        {replyTo && !isDeleted && (
                            <div
                                className={cn(
                                    "mb-1.5 px-2 py-1 rounded-md border-l-2 text-xs",
                                    isMine
                                        ? "bg-white/15 border-white/60 text-indigo-50"
                                        : "bg-slate-100 dark:bg-slate-700/40 border-indigo-500 text-slate-600 dark:text-slate-300"
                                )}
                            >
                                <p
                                    className={cn(
                                        "font-semibold",
                                        isMine
                                            ? "text-white"
                                            : "text-indigo-600 dark:text-indigo-400"
                                    )}
                                >
                                    {replyIsMine ? "You" : replySender?.name || "Unknown"}
                                </p>
                                <p className="opacity-90 truncate">
                                    {replyTo.deleted
                                        ? "Deleted message"
                                        : replyTo.text
                                        ? truncate(replyTo.text, 80)
                                        : replyTo.image
                                        ? "📷 Photo"
                                        : ""}
                                </p>
                            </div>
                        )}

                        {isDeleted ? (
                            <p>This message was deleted</p>
                        ) : (
                            <>
                                {message.image && (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                        src={message.image}
                                        alt="attachment"
                                        className="max-h-72 rounded-lg mb-1 cursor-pointer"
                                        onClick={() => window.open(message.image, "_blank")}
                                    />
                                )}
                                {message.text && (
                                    <p className="whitespace-pre-wrap break-words">
                                        {message.text}
                                    </p>
                                )}
                            </>
                        )}

                        <div
                            className={cn(
                                "flex items-center gap-1 mt-1 text-[10px]",
                                isDeleted
                                    ? "text-slate-400 dark:text-slate-500 justify-end"
                                    : isMine
                                    ? "text-indigo-100/80 justify-end"
                                    : "text-slate-400 dark:text-slate-500"
                            )}
                        >
                            {message.edited && !isDeleted && (
                                <span className="italic mr-0.5">edited</span>
                            )}
                            <span>{formatTime(message.createdAt)}</span>
                            {isMine && !isDeleted && tickStatus && (
                                <TickIcon status={tickStatus} />
                            )}
                        </div>
                    </div>

                    {!isDeleted && (
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen((v) => !v);
                                setPickerOpen(false);
                            }}
                            className={cn(
                                "absolute top-1 h-6 w-6 rounded-full bg-white dark:bg-slate-700 ring-1 ring-slate-200 dark:ring-slate-600 text-slate-500 dark:text-slate-300 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition",
                                isMine ? "-left-7" : "-right-7"
                            )}
                            title="More"
                        >
                            <MoreIcon />
                        </button>
                    )}

                    {menuOpen && (
                        <div
                            className={cn(
                                "absolute z-20 top-8 w-44 bg-white dark:bg-slate-800 rounded-xl shadow-xl ring-1 ring-black/5 dark:ring-white/10 py-1.5 text-sm overflow-hidden",
                                isMine ? "right-0" : "left-0"
                            )}
                        >
                            <button
                                type="button"
                                onClick={() => {
                                    setPickerOpen((v) => !v);
                                }}
                                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
                            >
                                <span className="text-base">😊</span> React
                            </button>

                            {pickerOpen && (
                                <div className="px-2 py-1 flex gap-1 border-y border-slate-100 dark:border-slate-700">
                                    {QUICK_REACTIONS.map((emoji) => (
                                        <button
                                            key={emoji}
                                            type="button"
                                            onClick={() => onReact(emoji)}
                                            className="h-8 w-8 rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 text-lg leading-none flex items-center justify-center transition"
                                        >
                                            {emoji}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={onReply}
                                className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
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
                                    <polyline points="9 17 4 12 9 7" />
                                    <path d="M20 18v-2a4 4 0 0 0-4-4H4" />
                                </svg>
                                Reply
                            </button>

                            {isMine && !message.image && (
                                <button
                                    type="button"
                                    onClick={onEdit}
                                    className="w-full text-left px-3 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 flex items-center gap-2"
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
                                        <path d="M12 20h9" />
                                        <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
                                    </svg>
                                    Edit
                                </button>
                            )}

                            {isMine && (
                                <button
                                    type="button"
                                    onClick={onDelete}
                                    className="w-full text-left px-3 py-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 flex items-center gap-2"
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
                                        <polyline points="3 6 5 6 21 6" />
                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                        <path d="M10 11v6" />
                                        <path d="M14 11v6" />
                                    </svg>
                                    Delete
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {reactionEntries.length > 0 && (
                    <div
                        className={cn(
                            "flex flex-wrap gap-1 mt-1",
                            isMine ? "justify-end" : "justify-start"
                        )}
                    >
                        {reactionEntries.map(([emoji, users]) => {

                            const mine = users.some(
                                (u) =>
                                    (typeof u === "object" ? u._id : u) ===
                                    currentUserId
                            );

                            return (
                                <button
                                    key={emoji}
                                    type="button"
                                    onClick={() => onReact(emoji)}
                                    className={cn(
                                        "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-xs ring-1 transition",
                                        mine
                                            ? "bg-indigo-100 dark:bg-indigo-900/40 ring-indigo-300 dark:ring-indigo-700 text-indigo-700 dark:text-indigo-200"
                                            : "bg-white dark:bg-slate-800 ring-slate-200 dark:ring-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700"
                                    )}
                                >
                                    <span>{emoji}</span>
                                    <span className="font-semibold">
                                        {users.length}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </li>
    );
};

export default MessageBubble;
