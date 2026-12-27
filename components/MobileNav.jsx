"use client";
import { useState } from "react";

import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CiMenuFries } from "react-icons/ci";
import { useTranslations } from 'next-intl';
import LanguageSwitcher from "./LanguageSwitcher";
import ThemeSwitcher from "./ThemeSwitcher";
import { scrollToSection, useActiveSection } from "@/lib/useActiveSection";

const links = [
    { name: "home", section: "home" },
    { name: "services", section: "services" },
    { name: "resume", section: "resume" },
    { name: "projects", section: "projects" },
    { name: "contact", section: "contact" }
];

export const MobileNav = () => {
    const params = useParams();
    const t = useTranslations('nav');
    const locale = params.locale || 'id';
    const [isOpen, setIsOpen] = useState(false);
    const activeSection = useActiveSection('home');

    const handleNavClick = (e, section) => {
        setIsOpen(false);
        if (typeof window !== 'undefined' && document.getElementById(section)) {
            e.preventDefault();
            setTimeout(() => scrollToSection(section), 180);
        }
    };

    return (
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger className="sku-raised flex items-center justify-center rounded-2xl w-12 h-12 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5 active:scale-95">
                <CiMenuFries className="text-[28px] text-accent" />
            </SheetTrigger>
            <SheetContent side="right" className="sku-sheet flex flex-col">
                <div className="mt-24 mb-10 text-center text-2xl">
                    <Link href={`/${locale}#home`} onClick={(e) => handleNavClick(e, 'home')}>
                        <h1 className="text-4xl font-semibold mb-6 sku-emboss">Nafi'<span className="text-accent">.</span></h1>
                    </Link>
                </div>

                {/* Language & Theme Switcher */}
                <div className="flex flex-col gap-4 justify-center items-center mb-8">
                    <LanguageSwitcher />
                    <ThemeSwitcher />
                </div>

                <nav className="flex flex-col gap-6 justify-center items-center">
                    {links.map((link, index) => {
                        const href = `/${locale}#${link.section}`;
                        const isActive = activeSection === link.section;

                        return (
                            <Link
                                key={index}
                                href={href}
                                onClick={(e) => handleNavClick(e, link.section)}
                                className={`${
                                    isActive
                                        ? "text-accent sku-emboss drop-shadow-[0_0_8px_rgba(75,112,245,0.6)] border-b-2 border-accent"
                                        : "text-primary-text/80 hover:text-accent"
                                } capitalize text-xl transition-all duration-200`}
                            >
                                {t(link.name)}
                            </Link>
                        );
                    })}
                </nav>
            </SheetContent>
        </Sheet>
    );
};

export default MobileNav;
