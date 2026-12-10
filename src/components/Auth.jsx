import { useState } from "react";
import { supabase } from "../lib/supabaseClient";
import PasswordChecklist, { isPasswordStrong } from "./PasswordChecklist";
import {
    Lock,
    Mail,
    User,
    Loader2,
    Eye,
    EyeOff,
    ArrowLeft,
} from "lucide-react";

export default function Auth({ initialMode = "login", onRecoveryComplete }) {
    const [mode, setMode] = useState(initialMode); // 'login' | 'signup' | 'forgot' | 'recovery'
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);

    const switchMode = (nextMode) => {
        setMode(nextMode);
        setError(null);
        setMessage(null);
        setPassword("");
        setConfirmPassword("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (mode === "signup") {
                const cleanUsername = username.trim();
                if (!cleanUsername) throw new Error("Please enter a username.");
                if (!isPasswordStrong(password)) {
                    throw new Error(
                        "Please meet all password strength requirements before signing up.",
                    );
                }

                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: { username: cleanUsername },
                    },
                });
                if (error) throw error;
                setMessage(
                    "Account created! Check your email for a confirmation link, or log in.",
                );
            } else if (mode === "login") {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
            } else if (mode === "forgot") {
                const { error } = await supabase.auth.resetPasswordForEmail(
                    email,
                    {
                        redirectTo: window.location.origin,
                    },
                );
                if (error) throw error;
                setMessage("Password reset link sent! Check your email inbox.");
            } else if (mode === "recovery") {
                if (!isPasswordStrong(password)) {
                    throw new Error(
                        "Your new password must meet all strength requirements.",
                    );
                }
                if (password !== confirmPassword) {
                    throw new Error("Passwords do not match.");
                }

                const { error } = await supabase.auth.updateUser({ password });
                if (error) throw error;

                setMessage(
                    "Password updated successfully! Redirecting to your dashboard...",
                );
                setTimeout(() => {
                    if (onRecoveryComplete) onRecoveryComplete();
                }, 1200);
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const headers = {
        login: {
            title: "Welcome Back",
            subtitle: "Sign in to access your daily habits",
            cta: "Log In",
        },
        signup: {
            title: "Create an Account",
            subtitle: "Personalize your daily habit dashboard",
            cta: "Sign Up",
        },
        forgot: {
            title: "Reset Password",
            subtitle: "Enter your email and we will send a recovery link",
            cta: "Send Reset Link",
        },
        recovery: {
            title: "Set New Password",
            subtitle: "Choose a strong password for your account",
            cta: "Update Password",
        },
    };

    const currentHeader = headers[mode] || headers.login;

    return (
        <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl w-full max-w-md shadow-xl">
                <div className="text-center mb-6">
                    <h1 className="text-2xl font-bold text-white tracking-tight">
                        {currentHeader.title}
                    </h1>
                    <p className="text-sm text-slate-400 mt-1">
                        {currentHeader.subtitle}
                    </p>
                </div>

                {error && (
                    <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg">
                        {error}
                    </div>
                )}

                {message && (
                    <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-lg">
                        {message}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    {mode === "signup" && (
                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Username
                            </label>
                            <div className="relative">
                                <User
                                    className="absolute left-3 top-2.5 text-slate-500"
                                    size={18}
                                />
                                <input
                                    type="text"
                                    required
                                    value={username}
                                    onChange={(e) =>
                                        setUsername(e.target.value)
                                    }
                                    placeholder="e.g., Alex"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    {(mode === "login" ||
                        mode === "signup" ||
                        mode === "forgot") && (
                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Email
                            </label>
                            <div className="relative">
                                <Mail
                                    className="absolute left-3 top-2.5 text-slate-500"
                                    size={18}
                                />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    {(mode === "login" ||
                        mode === "signup" ||
                        mode === "recovery") && (
                        <div>
                            <div className="flex items-center justify-between mb-1.5">
                                <label className="block text-xs font-medium text-slate-300">
                                    {mode === "recovery"
                                        ? "New Password"
                                        : "Password"}
                                </label>
                                {mode === "login" && (
                                    <button
                                        type="button"
                                        onClick={() => switchMode("forgot")}
                                        className="text-xs text-indigo-400 hover:text-indigo-300 transition cursor-pointer"
                                    >
                                        Forgot password?
                                    </button>
                                )}
                            </div>

                            <div className="relative">
                                <Lock
                                    className="absolute left-3 top-2.5 text-slate-500"
                                    size={18}
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    placeholder="••••••••"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                />
                                <button
                                    type="button"
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 cursor-pointer"
                                    title={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOff size={17} />
                                    ) : (
                                        <Eye size={17} />
                                    )}
                                </button>
                            </div>

                            {(mode === "signup" || mode === "recovery") && (
                                <PasswordChecklist password={password} />
                            )}
                        </div>
                    )}

                    {mode === "recovery" && (
                        <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <Lock
                                    className="absolute left-3 top-2.5 text-slate-500"
                                    size={18}
                                />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    required
                                    value={confirmPassword}
                                    onChange={(e) =>
                                        setConfirmPassword(e.target.value)
                                    }
                                    placeholder="••••••••"
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                    >
                        {loading && (
                            <Loader2 className="animate-spin" size={16} />
                        )}
                        {currentHeader.cta}
                    </button>
                </form>

                <div className="mt-6 text-center">
                    {mode === "forgot" || mode === "recovery" ? (
                        <button
                            type="button"
                            onClick={() => switchMode("login")}
                            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-indigo-400 transition cursor-pointer"
                        >
                            <ArrowLeft size={14} /> Back to Log In
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() =>
                                switchMode(
                                    mode === "signup" ? "login" : "signup",
                                )
                            }
                            className="text-xs text-slate-400 hover:text-indigo-400 transition cursor-pointer"
                        >
                            {mode === "signup"
                                ? "Already have an account? Log in"
                                : "Don't have an account? Sign up"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
