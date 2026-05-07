"use client";

import { useRef, useState } from "react";
import toast from "react-hot-toast";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Avatar from "@/components/ui/Avatar";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";
import { fileToDataUrl } from "@/lib/utils";

const ProfileModal = ({ onClose }) => {

    const user = useAuthStore((s) => s.user);
    const patchAuthUser = useAuthStore((s) => s.patchUser);

    const [name, setName] = useState(() => user?.name || "");
    const [avatarPreview, setAvatarPreview] = useState(
        () => user?.avatar || null
    );
    const [avatarDataUrl, setAvatarDataUrl] = useState(null);
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const fileRef = useRef(null);

    const handlePick = async (e) => {

        const file = e.target.files?.[0];
        e.target.value = "";
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Choose an image file");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be under 5MB");
            return;
        }

        try {
            const dataUrl = await fileToDataUrl(file);
            setAvatarDataUrl(dataUrl);
            setAvatarPreview(dataUrl);
        } catch {
            toast.error("Could not read image");
        }
    };

    const handleSubmit = async () => {

        if (!user) return;

        const trimmed = name.trim();
        if (!trimmed) {
            toast.error("Name is required");
            return;
        }

        if (newPassword && newPassword.length < 6) {
            toast.error("New password must be at least 6 characters");
            return;
        }

        if (newPassword && !currentPassword) {
            toast.error("Enter your current password to change it");
            return;
        }

        setSaving(true);
        try {

            const payload = {
                name: trimmed,
                ...(avatarDataUrl ? { avatar: avatarDataUrl } : {}),
                ...(newPassword
                    ? {
                          currentPassword,
                          newPassword
                      }
                    : {})
            };

            const { data } = await api.patch("/api/auth/me", payload);
            const next = data?.user;
            if (next) {
                patchAuthUser(next);
            }
            toast.success("Profile updated");
            onClose?.();
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Could not update profile"
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open
            onClose={onClose}
            title="Edit profile"
            size="md"
            footer={
                <>
                    <Button
                        variant="secondary"
                        onClick={onClose}
                        className="w-full sm:w-auto"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleSubmit}
                        disabled={saving}
                        className="w-full sm:w-auto"
                    >
                        {saving ? "Saving…" : "Save"}
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                <div className="flex flex-col items-center gap-3">
                    <Avatar
                        name={name || user?.name}
                        src={avatarPreview}
                        size="lg"
                    />
                    <input
                        ref={fileRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePick}
                    />
                    <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => fileRef.current?.click()}
                    >
                        Change photo
                    </Button>
                </div>

                <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                        Display name
                    </label>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40"
                    />
                </div>

                <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                        Change password (optional)
                    </p>
                    <div className="space-y-2">
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) =>
                                setCurrentPassword(e.target.value)
                            }
                            placeholder="Current password"
                            autoComplete="current-password"
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
                        />
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password"
                            autoComplete="new-password"
                            className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>
            </div>
        </Modal>
    );
};

export default ProfileModal;
