"use client";

const EmptyState = () => {

    return (
        <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-slate-100 via-white to-indigo-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950">
            <div className="text-center max-w-sm px-6">
                <div className="mx-auto h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white shadow-lg">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-8 w-8"
                    >
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-800 dark:text-slate-100">
                    Welcome to Pulse Chat
                </h2>
                <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    Pick a conversation from the sidebar or start a new chat
                    to begin messaging. You can also create a group with
                    friends.
                </p>
            </div>
        </div>
    );
};

export default EmptyState;
