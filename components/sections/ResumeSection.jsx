'use client';

import { useState } from "react";
import { useTranslations } from 'next-intl';

import { FaHtml5, FaCss3, FaJs, FaReact, FaNodeJs, FaGitAlt, FaRobot, FaPython, FaDocker, FaFigma, FaCode } from "react-icons/fa";
import { SiNextdotjs, SiTailwindcss, SiMongodb, SiExpress, SiMqtt, SiMysql, SiArduino, SiFlutter, SiCpanel, SiTypescript, SiPostgresql } from "react-icons/si";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@components/ui/tooltip";
import { ScrollArea } from "@components/ui/scroll-area";
import { motion } from "framer-motion";
import { DEFAULT_SKILLS } from "@/lib/portfolio-defaults";

const ICON_MAP = {
  html5: <FaHtml5 />,
  css3: <FaCss3 />,
  javascript: <FaJs />,
  typescript: <SiTypescript />,
  nodejs: <FaNodeJs />,
  react: <FaReact />,
  tailwind: <SiTailwindcss />,
  nextjs: <SiNextdotjs />,
  express: <SiExpress />,
  mongodb: <SiMongodb />,
  mysql: <SiMysql />,
  postgresql: <SiPostgresql />,
  flutter: <SiFlutter />,
  python: <FaPython />,
  docker: <FaDocker />,
  figma: <FaFigma />,
  git: <FaGitAlt />,
  cpanel: <SiCpanel />,
  ai: <FaRobot />,
  mqtt: <SiMqtt />,
  arduino: <SiArduino />,
  code: <FaCode />,
};

const ResumeSection = ({ resume: resumeProp, skills: skillsProp }) => {
  const [openSkillIndex, setOpenSkillIndex] = useState(null);
  const t = useTranslations('resume');
  const tNav = useTranslations('nav');

  const about = resumeProp?.about || t.raw('about');
  const experienceData = resumeProp?.experience || t.raw('experience');
  const educationData = resumeProp?.education || t.raw('education');
  const skillsData = resumeProp?.skills || t.raw('skills');
  const tabsLabels = resumeProp?.tabs || {
    experience: t('tabs.experience'),
    education: t('tabs.education'),
    skills: t('tabs.skills'),
    about: t('tabs.about'),
  };

  const sortedExperienceItems = [...(experienceData?.items || [])].sort((a, b) => {
    const dateA = (a.sortDate === "Now" || a.sortDate === "Sekarang") ? "9999-12" : (a.sortDate || "0000-00");
    const dateB = (b.sortDate === "Now" || b.sortDate === "Sekarang") ? "9999-12" : (b.sortDate || "0000-00");
    return dateB.localeCompare(dateA);
  });

  const rawSkills = Array.isArray(skillsProp) && skillsProp.length > 0 ? skillsProp : DEFAULT_SKILLS;
  const skillList = rawSkills.map((s) => ({
    name: s.name,
    icon: ICON_MAP[(s.iconKey || 'code').toLowerCase()] || <FaCode />,
  }));

  return (
    <section id="resume" className="scroll-mt-28 xl:scroll-mt-32 py-16 xl:py-24">
      <div className="container mx-auto">
        <div className="mb-10 text-center xl:text-left">
          <span className="sku-pill inline-block px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            {tNav('resume')}
          </span>
          <h2 className="h2 text-primary-text sku-emboss">{tNav('resume')}</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <Tabs defaultValue="experience" className="flex flex-col xl:flex-row gap-[50px]">
            <TabsList className="flex flex-col w-full max-w-[380px] mx-auto xl:mx-0 gap-4 h-fit">
              <TabsTrigger value="experience">{tabsLabels.experience}</TabsTrigger>
              <TabsTrigger value="education">{tabsLabels.education}</TabsTrigger>
              <TabsTrigger value="skills">{tabsLabels.skills}</TabsTrigger>
              <TabsTrigger value="about">{tabsLabels.about}</TabsTrigger>
            </TabsList>

            <div className="w-full">
              {/* Experience */}
              <TabsContent value="experience" className="w-full mt-0">
                <div className="flex flex-col gap-[24px] text-center xl:text-left">
                  <h3 className="text-3xl xl:text-4xl font-bold text-primary-text sku-emboss">{experienceData.title}</h3>
                  <p className="max-w-[600px] text-primary-text/65 mx-auto xl:mx-0 sku-engrave">{experienceData.desc}</p>
                  <ScrollArea className="h-[420px]">
                    <ul className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] pr-2">
                      {sortedExperienceItems.map((item, index) => {
                        return (
                          <li key={index} className="sku-panel h-auto py-6 px-8 flex flex-col justify-start lg:items-start gap-3">
                            <span className="text-accent text-sm font-semibold whitespace-nowrap overflow-hidden text-ellipsis sku-emboss">{item.time}</span>
                            <h4 className="text-xl min-h-[56px] text-center lg:text-left font-bold line-clamp-3 sku-emboss">{item.position}</h4>
                            <div className="flex items-center gap-3">
                              <span className="w-[6px] h-[6px] bg-accent rounded-full flex-shrink-0 shadow-[0_0_6px_rgba(75,112,245,0.7)]"></span>
                              <p className="text-primary-text/70 font-medium">{item.company}</p>
                            </div>
                            <p className="text-primary-text/65 text-sm leading-relaxed">{item.desc}</p>
                          </li>
                        );
                      })}
                    </ul>
                  </ScrollArea>
                </div>
              </TabsContent>

              {/* Education */}
              <TabsContent value="education" className="w-full mt-0">
                <div className="flex flex-col gap-[24px] text-center xl:text-left">
                  <h3 className="text-3xl xl:text-4xl font-bold text-primary-text sku-emboss">{educationData.title}</h3>
                  <p className="max-w-[600px] text-primary-text/65 mx-auto xl:mx-0 sku-engrave">{educationData.desc}</p>
                  <ScrollArea className="h-[420px]">
                    <ul className="grid grid-cols-1 lg:grid-cols-2 gap-[24px] items-start pr-2">
                      {(educationData.items || []).map((item, index) => {
                        return (
                          <li key={index} className="sku-panel h-auto py-6 px-8 flex flex-col justify-start items-center lg:items-start gap-3">
                            <span className="text-accent text-sm font-semibold sku-emboss">{item.time}</span>
                            <h4 className="text-xl min-h-[56px] text-center lg:text-left font-bold line-clamp-3 sku-emboss">{item.position}</h4>
                            <div className="flex items-start gap-3">
                              <span className="w-[6px] h-[6px] bg-accent rounded-full flex-shrink-0 mt-1.5 shadow-[0_0_6px_rgba(75,112,245,0.7)]"></span>
                              <p className="text-primary-text/70 font-medium line-clamp-2">{item.institution}</p>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </ScrollArea>
                </div>
              </TabsContent>

              {/* Skills */}
              <TabsContent value="skills" className="w-full h-full mt-0">
                <div className="flex flex-col gap-[24px]">
                  <div className="flex flex-col gap-[24px] text-center xl:text-left">
                    <h3 className="text-3xl xl:text-4xl font-bold text-primary-text sku-emboss">{skillsData.title}</h3>
                    <p className="max-w-[600px] text-primary-text/65 mx-auto xl:mx-0 sku-engrave">{skillsData.desc}</p>
                  </div>
                  <ul className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 xl:gap-[24px]">
                    {skillList.map((item, index) => {
                      return (
                        <li key={index}>
                          <Tooltip open={openSkillIndex === index} onOpenChange={(isOpen) => setOpenSkillIndex(isOpen ? index : null)}>
                            <TooltipTrigger
                              onClick={() => setOpenSkillIndex(openSkillIndex === index ? null : index)}
                              className="sku-skill-cell w-full h-[140px] flex items-center justify-center rounded-xl group"
                            >
                              <div className="text-5xl xl:text-6xl group-hover:text-accent transition-all duration-300 sku-emboss">
                                {item.icon}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="capitalize">{item.name}</p>
                            </TooltipContent>
                          </Tooltip>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </TabsContent>

              {/* About */}
              <TabsContent value="about" className="w-full text-center xl:text-left mt-0">
                <div className="flex flex-col gap-[24px]">
                  <h3 className="text-3xl xl:text-4xl font-bold text-primary-text sku-emboss">{about.title}</h3>
                  <p className="max-w-[600px] text-primary-text/65 mx-auto xl:mx-0 sku-engrave">{about.desc}</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 max-w-[620px] mx-auto xl:mx-0">
                    {(about.info || []).map((item, index) => {
                      return (
                        <li key={index} className="flex items-center justify-center xl:justify-start gap-4">
                          <span className="text-primary-text/65 sku-engrave">{item.fieldName}</span>
                          <span className="text-lg text-primary-text sku-emboss">{item.fieldValue}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </motion.div>
      </div>
    </section>
  );
};

export default ResumeSection;
