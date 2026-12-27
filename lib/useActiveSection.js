'use client';

import { useEffect, useState } from 'react';

export const SECTION_IDS = ['home', 'services', 'resume', 'projects', 'contact'];

export function scrollToSection(sectionId) {
  if (typeof window === 'undefined') return false;
  const target = document.getElementById(sectionId);
  if (!target) return false;
  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  window.history.replaceState(null, '', `#${sectionId}`);
  return true;
}

export function useActiveSection(defaultSection = 'home') {
  const [activeSection, setActiveSection] = useState(defaultSection);

  useEffect(() => {
    const updateActive = () => {
      const scrollPos = window.scrollY + 200;
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;

      if (nearBottom) {
        setActiveSection('contact');
        return;
      }

      for (let i = SECTION_IDS.length - 1; i >= 0; i--) {
        const id = SECTION_IDS[i];
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(id);
          return;
        }
      }

      setActiveSection(defaultSection);
    };

    updateActive();
    window.addEventListener('scroll', updateActive, { passive: true });
    return () => window.removeEventListener('scroll', updateActive);
  }, [defaultSection]);

  return activeSection;
}
