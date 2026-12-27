'use client';

import { Button } from "@components/ui/button";
import { Input } from "@components/ui/input";
import { Textarea } from "@components/ui/textarea";
import { useTranslations } from 'next-intl';

import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@components/ui/select";
import { FaPhoneAlt, FaEnvelope, FaMapMarkedAlt } from "react-icons/fa";
import { motion } from 'framer-motion';

const ContactSection = ({ contact: contactProp, settings }) => {
  const t = useTranslations('contact');
  const tNav = useTranslations('nav');

  const title = contactProp?.title || t('title');
  const description = contactProp?.description || t('description');
  const formLabels = contactProp?.form || t.raw('form');
  const contactInfo = contactProp?.info || t.raw('info');

  const formEmail = settings?.contactFormEmail || 'nafiadiansyah24@gmail.com';
  const formRedirect = settings?.contactFormRedirect || 'https://naffscg.my.id';

  const iconMap = [
    <FaPhoneAlt key="phone" />,
    <FaEnvelope key="email" />,
    <FaMapMarkedAlt key="map" />
  ];

  return (
    <section id="contact" className="scroll-mt-28 xl:scroll-mt-32 py-16 xl:py-24">
      <div className="container mx-auto">
        <div className="mb-10 text-center xl:text-left">
          <span className="sku-pill inline-block px-4 py-1 rounded-full text-xs font-semibold uppercase tracking-widest text-accent mb-3">
            {tNav('contact')}
          </span>
          <h2 className="h2 text-primary-text sku-emboss">{title}</h2>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col xl:flex-row gap-[30px]"
        >
          {/* Form */}
          <div className="xl:w-[54%] order-2 xl:order-none">
            <form
              action={`https://formsubmit.co/${formEmail}`}
              method="POST"
              className="sku-panel flex flex-col gap-6 p-8 xl:p-10"
            >
              <input type="hidden" name="_captcha" value="false" />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_next" value={formRedirect} />

              <h3 className="text-3xl xl:text-4xl text-accent sku-emboss">{title}</h3>
              <p className="text-primary-text/65 sku-engrave">
                {description}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input name="firstname" type="text" placeholder={formLabels.firstname} required />
                <Input name="lastname" type="text" placeholder={formLabels.lastname} required />
                <Input name="email" type="email" placeholder={formLabels.email} required />
                <Input name="phone" type="text" placeholder={formLabels.phone} />
              </div>

              <Select name="service">
                <SelectTrigger className="w-full px-6 sku-input">
                  <SelectValue placeholder={formLabels.selectService} />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="Web Development">{formLabels.services?.webDev}</SelectItem>
                    <SelectItem value="Data Entry">{formLabels.services?.dataEntry}</SelectItem>
                    <SelectItem value="Data Analysis">{formLabels.services?.dataAnalysis}</SelectItem>
                    <SelectItem value="IoT Development">{formLabels.services?.iot}</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Textarea
                name="message"
                className="h-[200px]"
                placeholder={formLabels.message}
                required
              />

              <Button size="md" className="max-w-44" type="submit">
                {formLabels.sendButton}
              </Button>
            </form>
          </div>

          {/* Info */}
          <div className="flex-1 flex items-center xl:justify-end order-1 xl:order-none mb-8 xl:mb-0">
            <ul className="flex flex-col gap-10">
              {contactInfo.map((item, index) => {
                return (
                  <li key={index} className="flex items-center gap-6">
                    <div className="sku-icon-badge w-[52px] h-[52px] xl:w-[72px] xl:h-[72px] text-accent rounded-xl flex items-center justify-center">
                      <div className="text-[28px]">{iconMap[index] || <FaEnvelope />}</div>
                    </div>
                    <div className="flex-1">
                      <p className="text-primary-text/65 sku-engrave">{item.title}</p>
                      <h3 className="text-xl text-primary-text sku-emboss">{item.desc}</h3>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ContactSection;
