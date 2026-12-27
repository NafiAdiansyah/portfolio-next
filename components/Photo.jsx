'use client';

import { motion } from "framer-motion";
import Image from "next/image";

export const Photo = ({ imageSrc = "/assets/Profile.png" }) => {
  return (
    <div className="w-full h-full relative">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{
          opacity: 1,
          transition: { duration: 0.4, delay: 2, ease: "easeInOut" }
        }}>
        {/* Liquid glass circular lens halo behind photo */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
            w-[270px] h-[270px] xl:w-[462px] xl:h-[462px] rounded-full"
          style={{
            background: 'linear-gradient(135deg, var(--glass-surface-from), var(--glass-bg-to))',
            backdropFilter: 'blur(24px) saturate(185%)',
            WebkitBackdropFilter: 'blur(24px) saturate(185%)',
            boxShadow: '0 16px 40px var(--glass-shadow), 0 0 50px rgba(75,112,245,0.16), inset 0 1.5px 0 var(--glass-specular-top), inset 1px 0 0 var(--glass-specular-side)',
            border: '1px solid var(--glass-border)',
          }}
        />
        {/* Image */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.4, delay: 2.4, ease: "easeInOut" }
          }}
          className="w-[260px] h-[260px] xl:w-[450px] xl:h-[450px] dark:mix-blend-lighten absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
          <Image src={imageSrc || "/assets/Profile.png"} priority quality={100} fill alt="Profile" unoptimized={Boolean(imageSrc && imageSrc.startsWith('http'))} className="object-contain" />
        </motion.div>
        {/* Animated circle */}
        <motion.svg
          initial={{ opacity: 0 }}
          animate={{
            opacity: 1,
            transition: { duration: 0.4, delay: 2.8, ease: "easeInOut" }
          }}
          className="w-[300px] h-[300px] xl:w-[506px] xl:h-[506px]"
          fill="transparent"
          viewBox="0 0 506 506"
          xmlns="http://www.w3.org/2000/svg"
        >
          <motion.circle
            cx="253"
            cy="253"
            r="250"
            strokeWidth="4"
            stroke="#4B70F5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ strokeDasharray: "24 20 0 0" }}
            animate={{
              strokeDasharray: ["15 120 25 25", "16 25 92 72", "4 250 22 22"],
              rotate: [120, 360],
            }}
            transition={{ duration: 20, ease: "easeInOut", repeat: Infinity, repeatType: "reverse" }}
          />
        </motion.svg>
      </motion.div>
    </div>
  )
}

export default Photo
