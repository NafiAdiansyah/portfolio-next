"use client";

import { useParams, usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";

const languages = [
    { code: "en", name: "EN", flag: "🇬🇧" },
    { code: "id", name: "ID", flag: "🇮🇩" }
];

const LanguageSwitcher = () => {
    const params = useParams();
    const pathname = usePathname();
    const router = useRouter();
    const currentLocale = params.locale || 'id';

    const handleLanguageChange = (newLocale) => {
        if (newLocale === currentLocale) return;
        const pathWithoutLocale = pathname.replace(`/${currentLocale}`, '') || '/';
        router.push(`/${newLocale}${pathWithoutLocale}`);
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
            {/* Animated Background */}
            <motion.div
                className="absolute rounded-full h-[32px] w-[46px]"
                style={{
                    background: 'linear-gradient(135deg, rgba(108,140,255,0.95) 0%, rgba(75,112,245,0.9) 100%)',
                    boxShadow: '0 4px 14px rgba(75,112,245,0.48), inset 0 1.5px 0 rgba(255,255,255,0.48), inset 0 -1px 0 rgba(0,0,0,0.16)',
                    border: '1px solid rgba(255,255,255,0.35)',
                }}
                initial={false}
                animate={{
                    x: currentLocale === "en" ? 0 : 46,
                }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            />

            {languages.map((lang) => (
                <button
                    key={lang.code}
                    onClick={() => handleLanguageChange(lang.code)}
                    className={`relative z-10 flex-1 h-full flex items-center justify-center text-sm font-bold transition-colors duration-300 ${currentLocale === lang.code ? "text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]" : "text-primary-text/55 hover:text-primary-text/85"
                        }`}
                >
                    {lang.name}
                </button>
            ))}
        </div>
    );
};

export default LanguageSwitcher;
