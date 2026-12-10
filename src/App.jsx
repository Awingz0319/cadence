import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import Auth from "./components/Auth";
import HabitModal from "./components/HabitModal";
import HabitItem from "./components/HabitItem";
import WeeklyChart from "./components/WeeklyChart";
import ActivityHeatmap from "./components/ActivityHeatmap";
import Settings from "./components/Settings";
import {
    generateWeeklyData,
    generateMonthlyHeatmap,
} from "./lib/analyticsHelper";
import { ACCENT_THEMES } from "./lib/themeHelper";
import {
    LogOut,
    Plus,
    Loader2,
    CheckSquare,
    BarChart3,
    Settings as SettingsIcon,
} from "lucide-react";
import { format } from "date-fns";

export default function App() {
    const [session, setSession] = useState(null);
    const [loading, setLoading] = useState(true);
    const [habits, setHabits] = useState([]);
    const [completedToday, setCompletedToday] = useState(new Set());
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState(null);
    const [activeTab, setActiveTab] = useState("habits");
    const [accentKey, setAccentKey] = useState(
        () => localStorage.getItem("habit_accent_theme") || "indigo",
    );

    const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

    const theme = ACCENT_THEMES[accentKey] || ACCENT_THEMES.indigo;
    const todayStr = format(new Date(), "yyyy-MM-dd");

    const handleSelectAccent = (key) => {
        setAccentKey(key);
        localStorage.setItem("habit_accent_theme", key);
    };

    const [selectedCategory, setSelectedCategory] = useState("All");
    const [seedingStarter, setSeedingStarter] = useState(false);

    const handleAddStarterPack = async () => {
        if (!session?.user?.id) return;
        setSeedingStarter(true);
        try {
            const starterHabits = [
                {
                    user_id: session.user.id,
                    title: "Walk 8,000 steps",
                    category: "Health & Fitness",
                },
                {
                    user_id: session.user.id,
                    title: "Read 20 pages of a book",
                    category: "Reading & Learning",
                },
                {
                    user_id: session.user.id,
                    title: "Practice an instrument or hobby (20 mins)",
                    category: "Creative & Hobbies",
                },
                {
                    user_id: session.user.id,
                    title: "15-min tidy & reset space",
                    category: "Home & Routine",
                },
            ];
            const { error } = await supabase
                .from("habits")
                .insert(starterHabits);
            if (error) throw error;
            await fetchHabitsData();
        } catch (err) {
            console.error("Error loading starter pack:", err.message);
        } finally {
            setSeedingStarter(false);
        }
    };

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session);
            setLoading(false);
        });

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === "PASSWORD_RECOVERY") {
                setIsPasswordRecovery(true);
            }
            setSession(session);
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const fetchHabitsData = async () => {
        if (!session?.user?.id) return;

        try {
            const { data: userHabits, error: habitError } = await supabase
                .from("habits")
                .select(
                    `
          id,
          title,
          category,
          created_at,
          habit_logs (
            completed_at
          )
        `,
                )
                .order("created_at", { ascending: false });

            if (habitError) throw habitError;

            const { data: todayLogs, error: logError } = await supabase
                .from("habit_logs")
                .select("habit_id")
                .eq("completed_at", todayStr);

            if (logError) throw logError;

            setHabits(userHabits || []);
            setCompletedToday(
                new Set((todayLogs || []).map((log) => log.habit_id)),
            );
        } catch (error) {
            console.error("Error fetching habits data:", error.message);
        }
    };

    useEffect(() => {
        if (session) {
            fetchHabitsData();
        }
    }, [session]);

    const handleToggle = async (habitId, isCompleted) => {
        const updatedCompleted = new Set(completedToday);

        if (isCompleted) {
            updatedCompleted.delete(habitId);
            setCompletedToday(updatedCompleted);
            await supabase
                .from("habit_logs")
                .delete()
                .match({ habit_id: habitId, completed_at: todayStr });
        } else {
            updatedCompleted.add(habitId);
            setCompletedToday(updatedCompleted);
            await supabase.from("habit_logs").insert([
                {
                    habit_id: habitId,
                    user_id: session.user.id,
                    completed_at: todayStr,
                },
            ]);
        }

        fetchHabitsData();
    };

    const handleDeleteHabit = async (habitId) => {
        setHabits(habits.filter((h) => h.id !== habitId));
        await supabase.from("habits").delete().eq("id", habitId);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-400">
                <Loader2 className="animate-spin mr-2" size={20} /> Loading...
            </div>
        );
    }

    if (!session) {
        return <Auth />;
    }

    const displayUsername = session.user.user_metadata?.username;
    const weeklyData = generateWeeklyData(habits);
    const heatmapData = generateMonthlyHeatmap(habits);

    const tabs = [
        { id: "habits", label: "Habits", icon: CheckSquare },
        { id: "analytics", label: "Analytics", icon: BarChart3 },
        { id: "settings", label: "Settings", icon: SettingsIcon },
    ];

    const activeCategories = [
        "All",
        ...new Set(habits.map((h) => h.category).filter(Boolean)),
    ];
    const filteredHabits =
        selectedCategory === "All"
            ? habits
            : habits.filter((h) => h.category === selectedCategory);

    if (!session || isPasswordRecovery) {
        return (
            <Auth
                initialMode={isPasswordRecovery ? "recovery" : "login"}
                onRecoveryComplete={() => setIsPasswordRecovery(false)}
            />
        );
    }

    return (
        <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 md:p-10">
            <div className="max-w-xl mx-auto space-y-5">
                {/* Top Header: Username covers email by default; reveals email smoothly on hover */}
                <header className="flex items-center justify-between">
                    <div className="group cursor-default">
                        <h1 className="text-2xl font-bold tracking-tight">
                            Daily Habits
                        </h1>
                        {displayUsername ? (
                            <div className="mt-0.5">
                                <p
                                    className={`text-sm font-semibold transition-colors ${theme.text}`}
                                >
                                    {displayUsername}
                                </p>
                                <p className="text-xs text-slate-400 max-h-0 opacity-0 overflow-hidden transition-all duration-200 ease-out group-hover:max-h-5 group-hover:opacity-100">
                                    {session.user.email}
                                </p>
                            </div>
                        ) : (
                            <p className="text-xs text-slate-400">
                                {session.user.email}
                            </p>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer ${theme.btn}`}
                        >
                            <Plus size={16} /> New Habit
                        </button>
                        <button
                            onClick={() => supabase.auth.signOut()}
                            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                            title="Log Out"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </header>

                {/* Segmented Tab Bar */}
                <nav className="grid grid-cols-3 gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition cursor-pointer ${
                                    isActive
                                        ? theme.tabActive
                                        : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
                                }`}
                            >
                                <Icon size={15} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>

                {/* TAB 1: DAILY HABITS */}
                {/* TAB 1: DAILY HABITS */}
                {activeTab === "habits" && (
                    <div className="space-y-3">
                        {/* Compact Category Filter Pills */}
                        {habits.length > 0 && activeCategories.length > 2 && (
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                                {activeCategories.map((cat) => {
                                    const isSelected = selectedCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            onClick={() =>
                                                setSelectedCategory(cat)
                                            }
                                            className={`px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                                                isSelected
                                                    ? theme.tabActive
                                                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {habits.length === 0 ? (
                            <div className="text-center py-10 px-4 border border-dashed border-slate-800 rounded-xl space-y-3">
                                <p className="text-slate-400 text-sm">
                                    No habits created yet. Add your own or start
                                    with an everyday routine!
                                </p>
                                <div className="flex items-center justify-center gap-2">
                                    <button
                                        onClick={() => setIsModalOpen(true)}
                                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${theme.btn}`}
                                    >
                                        + Create Custom Habit
                                    </button>
                                    <button
                                        onClick={handleAddStarterPack}
                                        disabled={seedingStarter}
                                        className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 transition cursor-pointer disabled:opacity-50"
                                    >
                                        {seedingStarter
                                            ? "Loading..."
                                            : "Load Everyday Starter Pack"}
                                    </button>
                                </div>
                            </div>
                        ) : (
                            filteredHabits.map((habit) => (
                                <HabitItem
                                    key={habit.id}
                                    habit={habit}
                                    isCompleted={completedToday.has(habit.id)}
                                    onToggle={handleToggle}
                                    onDelete={handleDeleteHabit}
                                />
                            ))
                        )}
                    </div>
                )}

                {/* TAB 2: ANALYTICS & VISUALIZATIONS */}
                {activeTab === "analytics" && (
                    <div className="space-y-4">
                        <ActivityHeatmap
                            data={heatmapData}
                            accentKey={accentKey}
                        />

                        <WeeklyChart
                            data={weeklyData}
                            selectedDay={selectedDay}
                            onSelectDay={(entry) => setSelectedDay(entry)}
                            accentKey={accentKey}
                        />

                        {selectedDay && (
                            <div
                                className={`p-4 bg-slate-900 border ${theme.border} rounded-xl space-y-2`}
                            >
                                <div className="flex items-center justify-between">
                                    <h3
                                        className={`text-xs font-semibold uppercase tracking-wider ${theme.text}`}
                                    >
                                        Completed on{" "}
                                        {selectedDay.fullDate ||
                                            selectedDay.day}
                                    </h3>
                                    <button
                                        onClick={() => setSelectedDay(null)}
                                        className="text-xs text-slate-500 hover:text-slate-300 cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>

                                {selectedDay.tasks?.length > 0 ? (
                                    <ul className="space-y-1">
                                        {selectedDay.tasks.map((title, i) => (
                                            <li
                                                key={i}
                                                className="text-sm text-slate-200 flex items-center gap-2"
                                            >
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                                {title}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-xs text-slate-500">
                                        No habits were logged for this day.
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: SETTINGS */}
                {activeTab === "settings" && (
                    <Settings
                        session={session}
                        accentKey={accentKey}
                        onSelectAccent={handleSelectAccent}
                    />
                )}
            </div>

            <HabitModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onHabitAdded={() => {
                    fetchHabitsData();
                    setActiveTab("habits");
                }}
                userId={session.user.id}
                accentKey={accentKey}
            />
        </div>
    );
}
