import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { HABIT_CATEGORIES, PRELOADED_HABITS } from "../lib/habitPresets";
import { ACCENT_THEMES } from "../lib/themeHelper";
import { X, Loader2, Sparkles } from "lucide-react";

export default function HabitModal({
    isOpen,
    onClose,
    onHabitAdded,
    userId,
    accentKey = "indigo",
}) {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("Health & Fitness");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    if (!isOpen) return null;

    const theme = ACCENT_THEMES[accentKey] || ACCENT_THEMES.indigo;
    const suggestions = PRELOADED_HABITS[category] || [];

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title.trim()) return;

        setLoading(true);
        setError(null);

        try {
            const { data, error: insertError } = await supabase
                .from("habits")
                .insert([{ title: title.trim(), category, user_id: userId }])
                .select();

            if (insertError) throw insertError;

            onHabitAdded(data[0]);
            setTitle("");
            onClose();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 relative shadow-2xl">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
                >
                    <X size={20} />
                </button>

                <h2 className="text-xl font-bold text-white mb-4">
                    Create New Habit
                </h2>

                {error && (
                    <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Category
                        </label>
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-white focus:outline-none focus:border-slate-600"
                        >
                            {HABIT_CATEGORIES.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Quick-Pick Everyday & Hobby Presets */}
                    <div className="space-y-2">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
                            <Sparkles size={12} className={theme.text} />
                            <span>Quick-pick ideas for {category}:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {suggestions.map((preset) => (
                                <button
                                    key={preset}
                                    type="button"
                                    onClick={() => setTitle(preset)}
                                    className={`text-xs px-2.5 py-1 rounded-lg border transition cursor-pointer text-left ${
                                        title === preset
                                            ? `${theme.border} bg-slate-800 text-white`
                                            : "bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700"
                                    }`}
                                >
                                    {preset}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Habit Name
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="Pick an idea above or type your own..."
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-slate-600"
                        />
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 text-sm text-slate-400 hover:text-white transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className={`font-medium px-4 py-2 rounded-lg text-sm transition flex items-center gap-2 disabled:opacity-50 cursor-pointer ${theme.btn}`}
                        >
                            {loading && (
                                <Loader2 className="animate-spin" size={16} />
                            )}
                            Save Habit
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
