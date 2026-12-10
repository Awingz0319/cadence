import { Palette, User } from "lucide-react";

export default function Settings({ session }) {
    return (
        <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <User size={18} className="text-indigo-400" />
                    <h2 className="text-sm font-semibold text-slate-200">
                        Account Profile
                    </h2>
                </div>

                <div className="space-y-1 text-xs">
                    <p className="text-slate-400">Signed in as</p>
                    <p className="text-slate-200 font-medium">
                        {session?.user?.email}
                    </p>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3">
                <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
                    <Palette size={18} className="text-indigo-400" />
                    <h2 className="text-sm font-semibold text-slate-200">
                        Appearance & Accent Color
                    </h2>
                </div>

                <p className="text-xs text-slate-400">
                    Theme accent color customization will be added here in the
                    next update.
                </p>
            </div>
        </div>
    );
}
