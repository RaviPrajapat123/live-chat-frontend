"use client";

const EMOJI_GROUPS = {
    Smileys: [
        "😀", "😃", "😄", "😁", "😆", "🥹", "😂", "🤣",
        "😊", "😇", "🙂", "🙃", "😉", "😌", "😍", "🥰",
        "😘", "😗", "😙", "😚", "😋", "😛", "😜", "🤪",
        "😝", "🤑", "🤗", "🤭", "🤫", "🤔", "🤐", "🤨",
        "😐", "😑", "😶", "😏", "😒", "🙄", "😬", "🤥",
         "😔", "😪", "🤤", "😴", "😷", "🤒", "🤕"
    ],
    Gestures: [
        "👍", "👎", "👊", "✊", "🤛", "🤜", "🤞", "✌️",
        "🤟", "🤘", "👌", "🤌", "🤏", "👈", "👉", "👆",
        "👇", "☝️", "✋", "🤚", "🖐️", "🖖", "👋", "🤙",
        "💪", "🙏", "👏", "🤝", "🙌", "👐"
    ],
    Hearts: [
        "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍",
        "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖",
        "💘", "💝"
    ],
    Things: [
        "🔥", "✨", "🎉", "🎊", "🎁", "🎈", "🥳", "🎂",
        "☕", "🍕", "🍔", "🍟", "🍿", "🌮", "🍣", "🍩",
        "🍫", "🍦", "🚀", "⚡", "💯", "✅", "❌", "⭐"
    ]
};

const EmojiPicker = ({ onSelect, onClose }) => {

    return (
        <div className="absolute bottom-14 left-0 z-20 w-72 max-h-72 overflow-y-auto bg-white dark:bg-slate-800 rounded-xl shadow-2xl ring-1 ring-black/5 dark:ring-white/10 scrollbar-thin">
            <div className="px-3 py-2 sticky top-0 bg-white/95 dark:bg-slate-800/95 backdrop-blur border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Emoji
                </span>
                <button
                    type="button"
                    onClick={onClose}
                    className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-3.5 w-3.5"
                    >
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            </div>
            <div className="p-2 space-y-3">
                {Object.entries(EMOJI_GROUPS).map(([group, emojis]) => (
                    <div key={group}>
                        <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase mb-1 px-1">
                            {group}
                        </p>
                        <div className="grid grid-cols-8 gap-0.5">
                            {emojis.map((e) => (
                                <button
                                    key={e}
                                    type="button"
                                    onClick={() => onSelect(e)}
                                    className="text-xl rounded-md hover:bg-slate-100 dark:hover:bg-slate-700 p-1 transition"
                                >
                                    {e}
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default EmojiPicker;
