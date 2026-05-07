"use client";

const TypingIndicator = ({ name }) => {

    return (
        <li className="flex justify-start items-end gap-2">
            <div className="w-8 shrink-0" />
            <div className="bg-white dark:bg-slate-800 ring-1 ring-slate-200 dark:ring-slate-700 rounded-2xl rounded-bl-sm px-4 py-3 flex items-center gap-1">
                {name && (
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1.5">
                        {name?.split(" ")[0]}
                    </span>
                )}
                <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
                <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
                <span className="h-2 w-2 rounded-full bg-indigo-500 typing-dot" />
            </div>
        </li>
    );
};

export default TypingIndicator;
