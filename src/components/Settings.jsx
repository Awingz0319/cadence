import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { ACCENT_THEMES } from "../lib/themeHelper";
import { Palette, User, Check, Loader2 } from "lucide-react";

export default function Settings({ session, accentKey, onSelectAccent }) {
    const currentUsername = session?.user?.user_metadata?.username || "";
    const [username, setUsername] = useState(currentUsername);
    const [saving, setSaving] = useState(false);
    const [statusMsg, setStatusMsg] = useState(null);

    const theme = ACCENT_THEMES[accentKey] || ACCENT_THEMES.indigo;

    const handleSaveUsername = async (e) => {
        e.preventDefault();
        if (!username.trim()) return;
        setSaving(true);
        setStatusMsg(null);

        try {
            const { error } = await supabase.auth.updateUser({
                data: { username: username.trim() },
            });
            if (error) throw error;
            setStatusMsg("Username updated!");
        } catch (err) {
            setStatusMsg(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* Profile & Username Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <User size={18} className={theme.text} />
                    <h2 className="text-sm font-semibold text-slate-200">
                        Account Profile
                    </h2>
                </div>

                <div className="space-y-1 text-xs">
                    <p className="text-slate-400">Email Address</p>
                    <p className="text-slate-200 font-medium">
                        {session?.user?.email}
                    </p>
                </div>

                <form onSubmit={handleSaveUsername} className="space-y-2 pt-1">
                    <label className="block text-xs text-slate-400">
                        Display Username
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Enter display name"
                            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg py-1.5 px-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-slate-600"
                        />
                        <button
                            type="submit"
                            disabled={saving}
                            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${theme.btn}`}
                        >
                            {saving && (
                                <Loader2 className="animate-spin" size={14} />
                            )}
                            Save
                        </button>
                    </div>
                    {statusMsg && (
                        <p className="text-xs text-emerald-400">{statusMsg}</p>
                    )}
                </form>
            </div>

            {/* Accent Color Picker Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Palette size={18} className={theme.text} />
                    <h2 className="text-sm font-semibold text-slate-200">
                        Dashboard Accent Color
                    </h2>
                </div>

                <div className="grid grid-cols-5 gap-2.5">
                    {Object.entries(ACCENT_THEMES).map(([key, item]) => {
                        const isSelected = accentKey === key;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onSelectAccent(key)}
                                className={`flex flex-col items-center gap-2 p-2.5 rounded-xl border transition cursor-pointer ${
                                    isSelected
                                        ? "bg-slate-800 border-slate-600 text-white"
                                        : "bg-slate-950 border-slate-800/80 text-slate-400 hover:border-slate-700"
                                }`}
                            >
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center ${item.swatch}`}
                                >
                                    {isSelected && (
                                        <Check
                                            size={14}
                                            className="text-white"
                                        />
                                    )}
                                </span>
                                <span className="text-[11px] font-medium">
                                    {item.name}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
