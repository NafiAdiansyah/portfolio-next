import { FaGithub, FaLinkedinIn, FaInstagram, FaGlobe, FaEnvelope, FaYoutube, FaTwitter } from "react-icons/fa";

const DEFAULT_SOCIALS = [
  { platform: "github", url: "https://github.com/NafiAdiansyah" },
  { platform: "linkedin", url: "https://www.linkedin.com/in/nafiadiansyah" },
  { platform: "instagram", url: "https://instagram.com/nafiadnsyh_" },
];

const ICON_BY_PLATFORM = {
  github: <FaGithub />,
  linkedin: <FaLinkedinIn />,
  instagram: <FaInstagram />,
  twitter: <FaTwitter />,
  youtube: <FaYoutube />,
  email: <FaEnvelope />,
  website: <FaGlobe />,
};

const Social = ({ containerStyles, iconStyles, socials }) => {
  const list = Array.isArray(socials) && socials.length > 0 ? socials : DEFAULT_SOCIALS;

  return (
    <div className={containerStyles}>
      {list
        .filter((item) => item?.url)
        .map((item, index) => {
          const key = (item.platform || "website").toLowerCase();
          const icon = ICON_BY_PLATFORM[key] || <FaGlobe />;
          const href = item.url || item.path;
          return (
            <a
              key={index}
              href={href}
              aria-label={item.platform || "social"}
              className={`sku-circle-btn ${iconStyles}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {icon}
            </a>
          );
        })}
    </div>
  );
};

export default Social;
