'use client';

import { BsArrowDownRight } from "react-icons/bs";
import { motion } from "framer-motion";
import { useTranslations } from 'next-intl';

const ServicesSection = ({ services: servicesProp }) => {
  const t = useTranslations('services');
  const tNav = useTranslations('nav');
  const services = servicesProp?.items || t.raw('items');

  const scrollToContact = (e) => {
    e.preventDefault();
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.history.replaceState(null, '', '#contact');
    }
  };

  return (
    <section id="services" className="scroll-mt-28 xl:scroll-mt-32 py-16 xl:py-24">
      <div className="container mx-auto">
        <div className="mb-10 text-center xl:text-left">
          <span className="sku-pill inline-block px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            {tNav('services')}
          </span>
          <h2 className="h2 text-primary-text sku-emboss">{tNav('services')}</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-[40px] xl:gap-[50px]"
        >
          {services.map((service, index) => {
            return (
              <div
                key={index}
                className="sku-panel relative overflow-hidden flex-1 flex flex-col gap-6 group p-8 transition-all duration-300 hover:border-accent/45 hover:shadow-[0_14px_38px_rgba(75,112,245,0.20),inset_0_1.5px_0_var(--glass-specular-top)]"
              >
                <div className="w-full flex justify-between items-center">
                  <div className="text-5xl font-extrabold text-outline text-transparent group-hover:text-outline-hover transition-all duration-500 sku-emboss">
                    {service.num}
                  </div>
                  <a
                    href="#contact"
                    onClick={scrollToContact}
                    aria-label={service.title}
                    className="sku-circle-btn w-[64px] h-[64px] rounded-full group-hover:bg-accent transition-all duration-500 flex items-center justify-center hover:-rotate-45"
                  >
                    <BsArrowDownRight className="text-2xl text-primary-text group-hover:text-white" />
                  </a>
                </div>
                <h3 className="text-[32px] xl:text-[38px] font-bold leading-none text-primary-text group-hover:text-accent transition-all duration-500 sku-emboss">
                  {service.title}
                </h3>
                <p className="text-primary-text/65 sku-engrave">{service.description}</p>
                <div className="sku-divider w-full mt-auto"></div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};

export default ServicesSection;
