"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AuthForm from "@/components/auth/AuthForm";
import useAuthStore from "@/store/authStore";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      router.replace("/chat");
    }
  }, [user, router]);

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-white/15 backdrop-blur-md flex items-center justify-center shadow-lg ring-1 ring-white/20">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-7 w-7 text-white"
            >
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
          </div>
          <h1 className="mt-4 text-3xl font-bold text-white tracking-tight">
            Pulse Chat
          </h1>
          <p className="mt-2 text-sm text-indigo-100/90">
            Real-time conversations, beautifully simple.
          </p>
        </div>

        <AuthForm />

        <p className="mt-6 text-center text-xs text-indigo-100/80">
          Built with Next.js, Fastify & Socket.IO
        </p>
      </div>
    </main>
  );
}
