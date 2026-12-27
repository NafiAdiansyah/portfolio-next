'use client';

import { Button } from "@/components/ui/button";
import { FiDownload } from "react-icons/fi";
import Social from "@/components/Social";
import Photo from "@/components/Photo";
import Stats from "@/components/Stats";
import GitHubCalendar from "@/components/GitHubCalendar";
import ServicesSection from "@/components/sections/ServicesSection";
import ResumeSection from "@/components/sections/ResumeSection";
import ProjectsSection from "@/components/sections/ProjectsSection";
import ContactSection from "@/components/sections/ContactSection";

export default function LandingPageClient({ portfolio }) {
  const { home, settings, skills, services, resume, projects, contact, stats } = portfolio;

  return (
    <main>
      {/* Home / Hero Section */}
      <section id="home" className="scroll-mt-28 xl:scroll-mt-32 h-full">
        <div className="container mx-auto h-full">
          <div className="flex flex-col xl:flex-row items-center justify-between xl:pt-8 xl:pb-24">
            {/* Text */}
            <div className="text-center xl:text-left order-2 xl:order-none">
              <span className="text-xl">{home.role}</span>
              <h1 className="h1 mb-6">{home.greeting} <br />
                <span className="text-accent">{home.name}</span>
              </h1>
              <p className="max-w-[500px] mb-9 text-primary-text/80">{home.description}
                <br />
                <br />
                {home.descriptionPart2}
              </p>
              {/* Button and Socials */}
              <div className="flex flex-col xl:flex-row items-center gap-8">
                <Button asChild variant="outline" size="lg" className="uppercase flex items-center gap-2">
                  <a
                    href={settings.cvUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{home.downloadCV}</span>
                    <FiDownload className="text-xl" />
                  </a>
                </Button>
                <div className="mb-8 xl:mb-0">
                  <Social
                    socials={settings.socials}
                    containerStyles="flex gap-6"
                    iconStyles="w-9 h-9 border border-accent rounded-full flex items-center justify-center text-accent text-base hover:bg-accent hover:text-primary hover:transition-all duration-500"
                  />
                </div>
              </div>
            </div>
            {/* Photo */}
            <div className="order-1 xl:order-none mb-8 xl:mb-0">
              <Photo imageSrc={settings.profileImage} />
            </div>
          </div>
        </div>
        <Stats stats={stats} />
        <GitHubCalendar username={settings.githubUsername} />
      </section>

      <div className="container mx-auto"><div className="sku-divider" /></div>

      {/* Services Section */}
      <ServicesSection services={services} />

      <div className="container mx-auto"><div className="sku-divider" /></div>

      {/* Resume Section */}
      <ResumeSection resume={resume} skills={skills} />

      <div className="container mx-auto"><div className="sku-divider" /></div>

      {/* Projects Section */}
      <ProjectsSection projects={projects} />

      <div className="container mx-auto"><div className="sku-divider" /></div>

      {/* Contact Section */}
      <ContactSection contact={contact} settings={settings} />
    </main>
  );
}
