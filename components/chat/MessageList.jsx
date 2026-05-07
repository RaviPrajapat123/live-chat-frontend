"use client";

import { Fragment, useEffect, useRef } from "react";
import MessageBubble from "./MessageBubble";
import TypingIndicator from "./TypingIndicator";
import Spinner from "@/components/ui/Spinner";

const formatDayLabel = (iso) => {

    if (!iso) return "";
    const d = new Date(iso);
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    const same = (a, b) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

    if (same(d, today)) return "Today";
    if (same(d, yesterday)) return "Yesterday";

    const diff = (today - d) / (1000 * 60 * 60 * 24);
    if (diff < 7) {
        return d.toLocaleDateString(undefined, { weekday: "long" });
    }

    return d.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: today.getFullYear() === d.getFullYear() ? undefined : "numeric"
    });
};

const sameDay = (a, b) => {
    if (!a || !b) return false;
    const da = new Date(a);
    const db = new Date(b);
    return (
        da.getFullYear() === db.getFullYear() &&
        da.getMonth() === db.getMonth() &&
        da.getDate() === db.getDate()
    );
};

const MessageList = ({
    messages,
    loading,
    currentUserId,
    isGroup,
    typingUser,
    chatMembers
}) => {

    const endRef = useRef(null);

    useEffect(() => {
        endRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typingUser]);

    if (loading) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <Spinner label="Loading messages…" />
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="flex-1 flex items-center justify-center">
                <p className="text-sm text-slate-400 dark:text-slate-500">
                    No messages yet. Send the first one!
                </p>
            </div>
        );
    }

    const others = chatMembers?.filter(
        (m) => m._id !== currentUserId
    ) || [];

    return (
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 scrollbar-thin">
            <ul className="space-y-1.5 max-w-3xl mx-auto">
                {messages.map((msg, idx) => {

                    const senderId =
                        typeof msg.sender === "object"
                            ? msg.sender?._id
                            : msg.sender;
                    const isMine = senderId === currentUserId;

                    const prev = messages[idx - 1];
                    const showDay =
                        !prev ||
                        !sameDay(prev.createdAt, msg.createdAt);

                    const prevSenderId =
                        typeof prev?.sender === "object"
                            ? prev?.sender?._id
                            : prev?.sender;
                    const next = messages[idx + 1];
                    const nextSenderId =
                        typeof next?.sender === "object"
                            ? next?.sender?._id
                            : next?.sender;

                    const senderChanged =
                        showDay || prevSenderId !== senderId;
                    const senderEnding =
                        !next ||
                        !sameDay(next.createdAt, msg.createdAt) ||
                        nextSenderId !== senderId;

                    const showName =
                        !isMine && isGroup && senderChanged;
                    const showAvatar = !isMine && senderEnding;

                    const isLastFromMe =
                        isMine &&
                        (idx === messages.length - 1 ||
                            (typeof messages[idx + 1].sender ===
                                "object"
                                ? messages[idx + 1].sender?._id
                                : messages[idx + 1].sender) !==
                                currentUserId);

                    let tickStatus = null;
                    if (
                        isLastFromMe &&
                        !msg.deleted &&
                        others.length > 0
                    ) {
                        const allSeen = others.every((u) =>
                            msg.seenBy?.includes(u._id)
                        );
                        const someSeen = others.some((u) =>
                            msg.seenBy?.includes(u._id)
                        );
                        if (allSeen) tickStatus = "read";
                        else if (someSeen) tickStatus = "delivered";
                        else tickStatus = "sent";
                    }

                    return (
                        <Fragment key={msg._id}>
                            {showDay && (
                                <li className="flex justify-center my-3">
                                    <span className="px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800/70 text-[10px] font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wider">
                                        {formatDayLabel(msg.createdAt)}
                                    </span>
                                </li>
                            )}
                            <MessageBubble
                                message={msg}
                                isMine={isMine}
                                isGroup={isGroup}
                                showAvatar={showAvatar}
                                showName={showName}
                                tickStatus={tickStatus}
                                currentUserId={currentUserId}
                            />
                        </Fragment>
                    );
                })}

                {typingUser && (
                    <TypingIndicator name={typingUser.name} />
                )}

                <div ref={endRef} />
            </ul>
        </div>
    );
};

export default MessageList;
