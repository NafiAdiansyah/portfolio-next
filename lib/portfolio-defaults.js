import idMessages from '@/messages/id.json';
import enMessages from '@/messages/en.json';

export const SKILL_ICON_OPTIONS = [
  { key: 'html5', label: 'HTML5' },
  { key: 'css3', label: 'CSS3' },
  { key: 'javascript', label: 'JavaScript' },
  { key: 'typescript', label: 'TypeScript' },
  { key: 'nodejs', label: 'Node.js' },
  { key: 'react', label: 'React.js' },
  { key: 'tailwind', label: 'Tailwind CSS' },
  { key: 'nextjs', label: 'Next.js' },
  { key: 'express', label: 'Express.js' },
  { key: 'mongodb', label: 'MongoDB' },
  { key: 'mysql', label: 'MySQL' },
  { key: 'postgresql', label: 'PostgreSQL' },
  { key: 'flutter', label: 'Flutter' },
  { key: 'python', label: 'Python' },
  { key: 'docker', label: 'Docker' },
  { key: 'figma', label: 'Figma' },
  { key: 'git', label: 'Git / GitHub' },
  { key: 'cpanel', label: 'cPanel' },
  { key: 'ai', label: 'AI-Assisted Dev' },
  { key: 'mqtt', label: 'MQTT' },
  { key: 'arduino', label: 'Arduino' },
  { key: 'code', label: 'Generic Code' },
];

export const DEFAULT_SKILLS = [
  { name: 'HTML5', iconKey: 'html5' },
  { name: 'CSS3', iconKey: 'css3' },
  { name: 'JavaScript', iconKey: 'javascript' },
  { name: 'Node.js', iconKey: 'nodejs' },
  { name: 'React.js', iconKey: 'react' },
  { name: 'Tailwind CSS', iconKey: 'tailwind' },
  { name: 'Next.js', iconKey: 'nextjs' },
  { name: 'Express.js', iconKey: 'express' },
  { name: 'MongoDB', iconKey: 'mongodb' },
  { name: 'MySQL', iconKey: 'mysql' },
  { name: 'Flutter', iconKey: 'flutter' },
  { name: 'Git / GitHub', iconKey: 'git' },
  { name: 'cPanel', iconKey: 'cpanel' },
  { name: 'AI-Assisted Dev', iconKey: 'ai' },
  { name: 'MQTT', iconKey: 'mqtt' },
  { name: 'Arduino', iconKey: 'arduino' },
];

export const DEFAULT_SETTINGS = {
  cvUrl: 'https://drive.google.com/file/d/1kZb4C3Wi9vN9bQRVj-AhjZQXQVaTF3xc/view?usp=drive_link',
  profileImage: '/assets/Profile.png',
  githubUsername: 'NafiAdiansyah',
  careerStartYear: 2022,
  projectsCompleted: 15,
  useLiveGithubCommits: true,
  codeCommitsBase: 0,
  contactFormEmail: 'nafiadiansyah24@gmail.com',
  contactFormRedirect: 'https://naffscg.my.id',
  socials: [
    { platform: 'github', url: 'https://github.com/NafiAdiansyah' },
    { platform: 'linkedin', url: 'https://www.linkedin.com/in/nafiadiansyah' },
    { platform: 'instagram', url: 'https://instagram.com/nafiadnsyh_' },
  ],
};

function buildLocaleContent(msg) {
  return {
    home: structuredClone(msg.home),
    services: structuredClone(msg.services),
    resume: structuredClone(msg.resume),
    projects: structuredClone(msg.projects),
    contact: structuredClone(msg.contact),
    statsLabels: {
      experience: msg.stats.items[0]?.text || 'Years of Experience',
      projects: msg.stats.items[1]?.text || 'Projects Completed',
      technologies: msg.stats.items[2]?.text || 'Technologies Used',
      commits: msg.stats.items[3]?.text || 'Code Commits',
    },
  };
}

export function buildDefaultPortfolio() {
  return {
    settings: structuredClone(DEFAULT_SETTINGS),
    skills: structuredClone(DEFAULT_SKILLS),
    locales: {
      id: buildLocaleContent(idMessages),
      en: buildLocaleContent(enMessages),
    },
  };
}
