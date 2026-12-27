"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { motion } from "framer-motion";
import { FaSun, FaMoon } from "react-icons/fa";

const ThemeSwitcher = () => {
    const [mounted, setMounted] = useState(false);
    const { theme, setTheme } = useTheme();

    // avoid hydration mismatch
    useEffect(() => setMounted(true), []);
    if (!mounted) return null;

    const roles = [
        { id: "light", icon: <FaSun />, label: "LIGHT" },
        { id: "dark", icon: <FaMoon />, label: "DARK" },
    ];

    const currentTheme = theme === "system" ? "dark" : theme;

    const toggleTheme = (newTheme) => {
        setTheme(newTheme);
    };

    return (
        <div
            className="flex items-center p-1 rounded-full relative w-[100px] h-[40px] overflow-hidden"
            style={{
                background: 'linear-gradient(135deg, var(--glass-bg-from), var(--glass-bg-to))',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                boxShadow: '0 6px 20px var(--glass-shadow), inset 0 1.5px 0 var(--glass-specular-top), inset 0 -1px 0 var(--glass-specular-bottom)',
                border: '1px solid var(--glass-border)'
            }}
        >
            {/* Animated sliding indicator */}
            <motion.div
                className="absolute rounded-full h-[32px] w-[46px]"
                style={{
                    background: 'linear-gradient(135deg, rgba(108,140,255,0.95) 0%, rgba(75,112,245,0.9) 100%)',
                    boxShadow: '0 4px 14px rgba(75,112,245,0.48), inset 0 1.5px 0 rgba(255,255,255,0.48), inset 0 -1px 0 rgba(0,0,0,0.16)',
                    border: '1px solid rgba(255,255,255,0.35)',
                }}
                initial={false}
                animate={{
                    x: currentTheme === "light" ? 0 : 46,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />

            {roles.map((role) => (
                <button
                    key={role.id}
                    onClick={() => toggleTheme(role.id)}
                    className={`relative z-10 flex-1 h-full flex items-center justify-center text-xs font-bold transition-colors duration-300 ${
                        currentTheme === role.id ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)]" : "text-primary-text/50 hover:text-primary-text/80"
                    }`}
                    aria-label={`Switch to ${role.label} mode`}
                >
                    <div className="flex flex-col items-center justify-center gap-0.5">
                        <span className="text-[10px]">{role.icon}</span>
                        <span className="scale-[0.8]">{role.label}</span>
                    </div>
                </button>
            ))}
        </div>
    );
};

export default ThemeSwitcher;
