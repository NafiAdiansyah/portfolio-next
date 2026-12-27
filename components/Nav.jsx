"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTranslations } from 'next-intl';
import { scrollToSection, useActiveSection } from "@/lib/useActiveSection";

const links = [
    { name: "home", section: "home" },
    { name: "services", section: "services" },
    { name: "resume", section: "resume" },
    { name: "projects", section: "projects" }
];

const Nav = () => {
    const params = useParams();
    const t = useTranslations('nav');
    const locale = params.locale || 'id';
    const activeSection = useActiveSection('home');

    const handleClick = (e, section) => {
        if (scrollToSection(section)) {
            e.preventDefault();
        }
    };

    return (
        <nav className="flex gap-8">
            {links.map((link, index) => {
                const href = `/${locale}#${link.section}`;
                const isActive = activeSection === link.section;

                return (
                    <Link
                        key={index}
                        href={href}
                        onClick={(e) => handleClick(e, link.section)}
                        className={`${
                            isActive
                                ? "text-accent sku-emboss border-b-2 border-accent drop-shadow-[0_0_8px_rgba(75,112,245,0.6)]"
                                : "text-primary-text/80 hover:text-accent hover:drop-shadow-[0_0_6px_rgba(75,112,245,0.4)]"
                        } capitalize font-medium transition-all duration-200 hover:-translate-y-0.5`}
                    >
                        {t(link.name)}
                    </Link>
                );
            })}
        </nav>
    );
};

export default Nav;
