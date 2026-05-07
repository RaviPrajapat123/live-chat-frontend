"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import api from "@/services/api";
import useAuthStore from "@/store/authStore";
import Button from "@/components/ui/Button";

const AuthForm = () => {

    const router = useRouter();
    const setAuth = useAuthStore((s) => s.setAuth);

    const [mode, setMode] = useState("login");
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {

        e.preventDefault();
        if (loading) return;

        if (!email || !password || (mode === "register" && !name)) {
            toast.error("Please fill all required fields");
            return;
        }

        setLoading(true);

        try {
            const endpoint =
                mode === "login"
                    ? "/api/auth/login"
                    : "/api/auth/register";
            const payload =
                mode === "login"
                    ? { email, password }
                    : { name, email, password };

            const { data } = await api.post(endpoint, payload);

            if (!data?.token) {
                toast.error(data?.message || "Authentication failed");
                return;
            }

            setAuth({ user: data.user, token: data.token });
            toast.success(
                `Welcome${data.user?.name ? ", " + data.user.name : ""}!`
            );
            router.replace("/chat");
        } catch (err) {
            toast.error(
                err?.response?.data?.message || "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10 p-6 sm:p-8">

            <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
                {["login", "register"].map((m) => (
                    <button
                        key={m}
                        type="button"
                        onClick={() => setMode(m)}
                        className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                            mode === m
                                ? "bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow"
                                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                        }`}
                    >
                        {m === "login" ? "Login" : "Register"}
                    </button>
                ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

                {mode === "register" && (
                    <Field
                        label="Full name"
                        type="text"
                        value={name}
                        onChange={setName}
                        placeholder="Jane Doe"
                        autoComplete="name"
                    />
                )}

                <Field
                    label="Email"
                    type="email"
                    value={email}
                    onChange={setEmail}
                    placeholder="you@example.com"
                    autoComplete="email"
                />

                <Field
                    label="Password"
                    type="password"
                    value={password}
                    onChange={setPassword}
                    placeholder="••••••••"
                    autoComplete={
                        mode === "login"
                            ? "current-password"
                            : "new-password"
                    }
                />

                <Button
                    type="submit"
                    disabled={loading}
                    size="lg"
                    className="w-full"
                >
                    {loading
                        ? "Please wait…"
                        : mode === "login"
                        ? "Sign in"
                        : "Create account"}
                </Button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
                {mode === "login"
                    ? "New to Pulse?"
                    : "Already have an account?"}{" "}
                <button
                    type="button"
                    onClick={() =>
                        setMode(mode === "login" ? "register" : "login")
                    }
                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold"
                >
                    {mode === "login" ? "Create one" : "Sign in"}
                </button>
            </p>
        </div>
    );
};

const Field = ({
    label,
    type,
    value,
    onChange,
    placeholder,
    autoComplete
}) => (
    <div>
        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {label}
        </label>
        <input
            type={type}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            autoComplete={autoComplete}
            className="w-full px-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-900/40 outline-none text-sm transition placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />
    </div>
);

export default AuthForm;
