'use client';

import { motion } from "framer-motion";
import React, { useState } from "react";
import { useTranslations } from 'next-intl';

import { BsArrowUpRight, BsGithub } from "react-icons/bs";
import { Swiper, SwiperSlide } from 'swiper/react';
import "swiper/css";

import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "@/components/ui/tooltip";
import Image from "next/image";
import { WorkSliderBtns } from "@components/WorkSliderBtns";

const ProjectsSection = ({ projects: projectsProp }) => {
  const t = useTranslations('projects');
  const tNav = useTranslations('nav');
  const projectsData = projectsProp?.items || t.raw('items') || [];
  const liveLabel = projectsProp?.liveProject || t('liveProject');
  const githubLabel = projectsProp?.github || t('github');

  const [activeIndex, setActiveIndex] = useState(0);
  const project = projectsData[activeIndex] || projectsData[0] || {
    num: "01",
    category: "",
    title: "",
    desc: "",
    stack: [],
    live: "",
    github: "",
    img: "",
  };

  const handleSlideChange = (swiper) => {
    setActiveIndex(swiper.activeIndex);
  };

  return (
    <section id="projects" className="scroll-mt-28 xl:scroll-mt-32 py-16 xl:py-24">
      <div className="container mx-auto">
        <div className="mb-10 text-center xl:text-left">
          <span className="sku-pill inline-block px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            {tNav('projects')}
          </span>
          <h2 className="h2 text-primary-text sku-emboss">{tNav('projects')}</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col xl:flex-row xl:gap-[30px]"
        >
          <div className="w-full xl:w-[50%] flex flex-col xl:justify-between order-2 xl:order-none">
            <div className="flex flex-col gap-[24px]">
              {/* Outline Num */}
              <div className="text-7xl xl:text-8xl leading-none font-extrabold text-transparent text-outline sku-emboss">
                {project.num}
              </div>
              {/* Project title & category */}
              <div>
                <span className="text-sm font-semibold text-accent uppercase tracking-wider">
                  {project.category}
                </span>
                <h3 className="text-[34px] xl:text-[42px] font-bold leading-tight text-primary-text capitalize sku-emboss mt-1">
                  {project.title}
                </h3>
              </div>
              {/* Project description */}
              <p className="text-primary-text/65 sku-engrave">{project.desc}</p>
              {/* Stack */}
              <div className="flex flex-wrap gap-2 mt-2">
                {(project.stack || []).map((item, index) => {
                  return (
                    <div
                      key={index}
                      className="sku-pill rounded-full px-3 py-1 text-accent text-xs font-semibold"
                    >
                      {item.name}
                    </div>
                  );
                })}
              </div>
              {/* Divider */}
              <div className="sku-divider"></div>
              {/* Action buttons */}
              <div className="flex items-center gap-4">
                {project.live && project.live !== "#" && (
                  <a href={project.live} target="_blank" rel="noopener noreferrer">
                    <TooltipProvider delayDuration={100}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="sku-circle-btn w-[64px] h-[64px] rounded-full flex items-center justify-center group">
                            <BsArrowUpRight className="text-primary-text text-2xl group-hover:text-accent" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{liveLabel}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </a>
                )}

                {project.github && project.github !== "#" && (
                  <a href={project.github} target="_blank" rel="noopener noreferrer">
                    <TooltipProvider delayDuration={100}>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="sku-circle-btn w-[64px] h-[64px] rounded-full flex items-center justify-center group">
                            <BsGithub className="text-primary-text text-2xl group-hover:text-accent" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>{githubLabel}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="w-full xl:w-[50%]">
            <Swiper
              spaceBetween={30}
              slidesPerView={1}
              className="xl:h-[480px] mb-10 xl:mb-0"
              onSlideChange={handleSlideChange}
            >
              {projectsData.map((item, index) => {
                return (
                  <SwiperSlide key={index} className="w-full">
                    <div className="sku-bezel h-[220px] xl:h-[390px] relative group flex justify-center items-center">
                      <div className="absolute top-0 bottom-0 w-full bg-gradient-to-t from-black/15 via-transparent to-white/10 pointer-events-none z-10"></div>
                      <div className="relative w-full h-full">
                        {item.img && (
                          <Image
                            src={item.img}
                            fill
                            alt={item.title || ""}
                            unoptimized={item.img.startsWith('http')}
                            className="object-contain"
                          />
                        )}
                      </div>
                    </div>
                  </SwiperSlide>
                );
              })}
              <WorkSliderBtns
                containerStyles="flex gap-2 absolute right-0 bottom-[calc(50%_-_22px)] xl:bottom-0 z-20 w-full justify-between xl:w-max xl:justify-none"
                btnStyles="sku-btn-accent text-white text-[22px] h-[44px] w-[44px] flex items-center justify-center transition-all rounded-full"
              />
            </Swiper>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ProjectsSection;
