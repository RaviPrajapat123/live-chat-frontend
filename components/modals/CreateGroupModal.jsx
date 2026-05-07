"use client";

import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import api from "@/services/api";
import useChatStore from "@/store/chatStore";

const CreateGroupModal = ({
    onClose,
    onCreated
}) => {

    const users = useChatStore((s) => s.users);
    const upsertChat = useChatStore((s) => s.upsertChat);
    const setActiveChatId = useChatStore((s) => s.setActiveChatId);

    const [name, setName] = useState("");
    const [search, setSearch] = useState("");
    const [selectedIds, setSelectedIds] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const filtered = useMemo(() => {

        const q = search.trim().toLowerCase();
        if (!q) return users;
        return users.filter(
            (u) =>
                u.name?.toLowerCase().includes(q) ||
                u.email?.toLowerCase().includes(q)
        );
    }, [users, search]);

    const toggle = (id) =>
        setSelectedIds((prev) =>
            prev.includes(id)
                ? prev.filter((x) => x !== id)
                : [...prev, id]
        );

    const submit = async () => {

        if (!name.trim()) {
            toast.error("Group name required");
            return;
        }
        if (selectedIds.length < 2) {
            toast.error("Pick at least 2 members");
            return;
        }

        setSubmitting(true);
        try {
            const { data } = await api.post("/api/chat/group", {
                name: name.trim(),
                members: selectedIds
            });
            upsertChat(data);
            setActiveChatId(data._id);
            toast.success("Group created");
            onCreated?.(data);
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Failed to create group"
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal
            open
            onClose={onClose}
            title="Create a group"
            size="md"
            footer={
                <>
                    <Button variant="secondary" onClick={onClose}>
                        Cancel
                    </Button>
                    <Button
                        onClick={submit}
                        disabled={submitting}
                    >
                        {submitting
                            ? "Creating…"
                            : `Create${
                                  selectedIds.length
                                      ? ` (${selectedIds.length})`
                                      : ""
                              }`}
                    </Button>
                </>
            }
        >
            <div className="space-y-4">

                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                        Group name
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Weekend Warriors"
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 outline-none text-sm"
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                        Add members
                    </label>
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search by name or email"
                        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40"
                    />
                </div>

                {selectedIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                        {selectedIds.map((id) => {
                            const u = users.find(
                                (x) => x._id === id
                            );
                            if (!u) return null;
                            return (
                                <span
                                    key={id}
                                    className="inline-flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 text-xs font-medium"
                                >
                                    <Avatar
                                        name={u.name}
                                        src={u.avatar}
                                        size="xs"
                                    />
                                    {u.name?.split(" ")[0]}
                                    <button
                                        type="button"
                                        onClick={() => toggle(id)}
                                        className="text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-200 ml-0.5"
                                    >
                                        ×
                                    </button>
                                </span>
                            );
                        })}
                    </div>
                )}

                <div className="max-h-64 overflow-y-auto scrollbar-thin border border-slate-200 dark:border-slate-700 rounded-lg">
                    {filtered.length === 0 ? (
                        <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
                            No users found
                        </p>
                    ) : (
                        <ul>
                            {filtered.map((u) => {
                                const checked = selectedIds.includes(u._id);
                                return (
                                    <li
                                        key={u._id}
                                        onClick={() => toggle(u._id)}
                                        className={`flex items-center gap-3 px-3 py-2 cursor-pointer transition ${
                                            checked
                                                ? "bg-indigo-50 dark:bg-indigo-950/40"
                                                : "hover:bg-slate-50 dark:hover:bg-slate-800"
                                        }`}
                                    >
                                        <Avatar
                                            name={u.name}
                                            src={u.avatar}
                                            size="sm"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                                                {u.name}
                                            </p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                                {u.email}
                                            </p>
                                        </div>
                                        <span
                                            className={`h-5 w-5 rounded-md border flex items-center justify-center ${
                                                checked
                                                    ? "bg-indigo-600 border-indigo-600 text-white"
                                                    : "border-slate-300 dark:border-slate-600"
                                            }`}
                                        >
                                            {checked && (
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="3"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    className="h-3 w-3"
                                                >
                                                    <polyline points="20 6 9 17 4 12" />
                                                </svg>
                                            )}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>
        </Modal>
    );
};

export default CreateGroupModal;
