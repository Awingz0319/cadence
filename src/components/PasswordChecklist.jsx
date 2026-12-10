import { Check, X } from "lucide-react";

export const PASSWORD_RULES = [
    {
        id: "length",
        label: "At least 8 characters",
        test: (pw) => pw.length >= 8,
    },
    {
        id: "upper",
        label: "One uppercase letter (A–Z)",
        test: (pw) => /[A-Z]/.test(pw),
    },
    {
        id: "lower",
        label: "One lowercase letter (a–z)",
        test: (pw) => /[a-z]/.test(pw),
    },
    { id: "number", label: "One number (0–9)", test: (pw) => /\d/.test(pw) },
    {
        id: "symbol",
        label: "One symbol (!@#$%^&*)",
        test: (pw) => /[^A-Za-z0-9]/.test(pw),
    },
];

export function isPasswordStrong(password) {
    return PASSWORD_RULES.every((rule) => rule.test(password));
}

export default function PasswordChecklist({ password }) {
    return (
        <ul className="mt-2 space-y-1 bg-slate-950/70 border border-slate-800/80 rounded-lg p-2.5">
            {PASSWORD_RULES.map((rule) => {
                const passed = rule.test(password);
                return (
                    <li
                        key={rule.id}
                        className={`flex items-center gap-2 text-[11px] transition-colors ${
                            passed ? "text-emerald-400" : "text-slate-500"
                        }`}
                    >
                        {passed ? (
                            <Check
                                size={13}
                                className="text-emerald-400 shrink-0"
                            />
                        ) : (
                            <X size={13} className="text-slate-600 shrink-0" />
                        )}
                        <span>{rule.label}</span>
                    </li>
                );
            })}
        </ul>
    );
}
