"use client";

import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import EmojiPicker from "./EmojiPicker";
import api from "@/services/api";
import { fileToDataUrl, truncate } from "@/lib/utils";
import { getSocket } from "@/socket";
import useChatStore from "@/store/chatStore";

const MessageInput = ({
    chatId,
    user,
    disabled = false
}) => {

    const replyDraft = useChatStore((s) => s.replyDraft);
    const editDraft = useChatStore((s) => s.editDraft);
    const clearReplyDraft = useChatStore((s) => s.clearReplyDraft);
    const clearEditDraft = useChatStore((s) => s.clearEditDraft);

    const [text, setText] = useState(() => editDraft?.text || "");
    const [emojiOpen, setEmojiOpen] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [sending, setSending] = useState(false);

    const inputRef = useRef(null);
    const fileInputRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const wrapperRef = useRef(null);

    useEffect(() => {

        if (!editDraft?._id) return;
        inputRef.current?.focus();
    }, [editDraft?._id]);

    useEffect(() => {

        const onKey = (e) => {
            if (e.key !== "Escape") return;
            if (!replyDraft && !editDraft) return;
            clearReplyDraft();
            clearEditDraft();
            setText("");
            setImagePreview(null);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [replyDraft, editDraft, clearReplyDraft, clearEditDraft]);

    useEffect(() => {

        const onClickOutside = (e) => {
            if (
                wrapperRef.current &&
                !wrapperRef.current.contains(e.target)
            ) {
                setEmojiOpen(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () =>
            document.removeEventListener("mousedown", onClickOutside);
    }, []);

    const emitTyping = () => {

        if (editDraft?._id) return;
        if (!chatId || !user) return;
        const socket = getSocket();
        socket.emit("typing", {
            chatId,
            user: { _id: user._id, name: user.name }
        });
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("stop_typing", {
                chatId,
                user: { _id: user._id, name: user.name }
            });
        }, 1200);
    };

    const handleTextChange = (v) => {
        setText(v);
        emitTyping();
    };

    const insertEmoji = (e) => {
        setText((prev) => prev + e);
        inputRef.current?.focus();
    };

    const handleFile = async (e) => {

        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Only images are supported");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be under 5MB");
            return;
        }

        try {
            const dataUrl = await fileToDataUrl(file);
            setImagePreview(dataUrl);
        } catch {
            toast.error("Failed to read file");
        }
    };

    const stopTypingNow = () => {

        if (!chatId || !user) return;
        getSocket().emit("stop_typing", {
            chatId,
            user: { _id: user._id, name: user.name }
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();
        if (sending || disabled) return;

        const trimmed = text.trim();

        if (editDraft?._id) {

            if (!trimmed) {
                toast.error("Message cannot be empty");
                return;
            }

            setSending(true);
            try {
                await api.patch(`/api/message/${editDraft._id}`, {
                    text: trimmed
                });
                clearEditDraft();
                setText("");
                stopTypingNow();
            } catch (err) {
                toast.error(
                    err?.response?.data?.message || "Could not update message"
                );
            } finally {
                setSending(false);
            }
            return;
        }

        if (!trimmed && !imagePreview) return;

        setSending(true);

        const replyToId = replyDraft?._id || undefined;

        try {
            if (imagePreview) {

                await api.post("/api/message", {
                    chatId,
                    text: trimmed,
                    image: imagePreview,
                    ...(replyToId ? { replyTo: replyToId } : {})
                });

            } else {

                const socket = getSocket();
                await new Promise((resolve, reject) => {

                    socket.timeout(8000).emit(
                        "send_message",
                        {
                            chatId,
                            sender: user._id,
                            text: trimmed,
                            ...(replyToId ? { replyTo: replyToId } : {})
                        },
                        (err, ack) => {
                            if (err) return reject(err);
                            if (!ack?.ok) {
                                return reject(new Error(ack?.error || "send failed"));
                            }
                            resolve(ack);
                        }
                    );
                });
            }

            setText("");
            setImagePreview(null);
            clearReplyDraft();
            stopTypingNow();
        } catch (err) {
            toast.error(err?.message || "Could not send message");
        } finally {
            setSending(false);
        }
    };

    return (
        <div
            ref={wrapperRef}
            className="relative px-3 py-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
        >
            {replyDraft && !editDraft && (
                <div className="mb-2 flex items-start gap-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 ring-1 ring-indigo-200 dark:ring-indigo-800 px-3 py-2 text-xs">
                    <div className="flex-1 min-w-0">
                        <p className="font-semibold text-indigo-700 dark:text-indigo-300">
                            Replying to{" "}
                            {replyDraft.sender?._id === user._id
                                ? "yourself"
                                : replyDraft.sender?.name || "Message"}
                        </p>
                        <p className="text-slate-600 dark:text-slate-400 truncate mt-0.5">
                            {replyDraft.deleted
                                ? "Deleted message"
                                : replyDraft.text
                                ? truncate(replyDraft.text, 120)
                                : replyDraft.image
                                ? "📷 Photo"
                                : ""}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => clearReplyDraft()}
                        className="shrink-0 h-6 w-6 rounded-full bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 shadow-sm ring-1 ring-slate-200 dark:ring-slate-600"
                        title="Cancel reply"
                    >
                        ×
                    </button>
                </div>
            )}

            {editDraft && (
                <div className="mb-2 flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 ring-1 ring-amber-200 dark:ring-amber-900 px-3 py-2 text-xs">
                    <div className="flex-1">
                        <p className="font-semibold text-amber-800 dark:text-amber-200">
                            Editing message
                        </p>
                        <p className="text-slate-600 dark:text-slate-400 mt-0.5">
                            Save with the button or press Esc to cancel.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            clearEditDraft();
                            setText("");
                        }}
                        className="shrink-0 h-6 w-6 rounded-full bg-white dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-100 shadow-sm ring-1 ring-slate-200 dark:ring-slate-600"
                        title="Cancel edit"
                    >
                        ×
                    </button>
                </div>
            )}

            {imagePreview && (
                <div className="mb-2 relative inline-block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={imagePreview}
                        alt="preview"
                        className="h-24 rounded-lg object-cover ring-1 ring-slate-200 dark:ring-slate-700"
                    />
                    <button
                        type="button"
                        onClick={() => setImagePreview(null)}
                        className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center shadow-lg"
                    >
                        ×
                    </button>
                </div>
            )}

            {emojiOpen && (
                <EmojiPicker
                    onSelect={insertEmoji}
                    onClose={() => setEmojiOpen(false)}
                />
            )}

            <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2"
            >
                <button
                    type="button"
                    title="Emoji"
                    onClick={() => setEmojiOpen((v) => !v)}
                    className="h-10 w-10 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 flex items-center justify-center transition"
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
                        <circle cx="12" cy="12" r="10" />
                        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
                        <line x1="9" y1="9" x2="9.01" y2="9" />
                        <line x1="15" y1="9" x2="15.01" y2="9" />
                    </svg>
                </button>

                <button
                    type="button"
                    title={editDraft ? "Can't attach while editing" : "Attach image"}
                    disabled={!!editDraft}
                    onClick={() => fileInputRef.current?.click()}
                    className="h-10 w-10 rounded-full text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 flex items-center justify-center transition disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent"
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
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                </button>

                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    className="hidden"
                />

                <input
                    ref={inputRef}
                    type="text"
                    value={text}
                    onChange={(e) => handleTextChange(e.target.value)}
                    placeholder={
                        editDraft ? "Edit your message…" : "Type a message…"
                    }
                    disabled={disabled || sending}
                    className="flex-1 px-4 py-2.5 rounded-full bg-slate-100 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-700 border border-transparent focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 outline-none text-sm transition text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />

                <button
                    type="submit"
                    disabled={
                        sending ||
                        disabled ||
                        (editDraft
                            ? !text.trim()
                            : !text.trim() && !imagePreview)
                    }
                    className="h-10 w-10 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-md hover:shadow-lg active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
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
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                </button>
            </form>
        </div>
    );
};

export default MessageInput;
