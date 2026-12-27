import { getMongoDb } from './mongodb';
import { buildDefaultPortfolio } from './portfolio-defaults';
import { getGithubLifetimeCommits } from './github-stats';

const COLLECTION_NAME = 'portfolio_content';
const DOC_ID = 'main';

function mergeWithDefaults(doc) {
  const defaults = buildDefaultPortfolio();
  if (!doc) return defaults;

  return {
    settings: {
      ...defaults.settings,
      ...(doc.settings || {}),
      socials: Array.isArray(doc.settings?.socials)
        ? doc.settings.socials
        : defaults.settings.socials,
    },
    skills: Array.isArray(doc.skills) ? doc.skills : defaults.skills,
    locales: {
      id: {
        ...defaults.locales.id,
        ...(doc.locales?.id || {}),
      },
      en: {
        ...defaults.locales.en,
        ...(doc.locales?.en || {}),
      },
    },
    updatedAt: doc.updatedAt || null,
  };
}

export async function getPortfolioDocument() {
  const defaults = buildDefaultPortfolio();

  try {
    const db = await getMongoDb();
    if (!db) {
      return { data: defaults, source: 'fallback-json', dbConnected: false };
    }

    const col = db.collection(COLLECTION_NAME);
    const existing = await col.findOne({ _id: DOC_ID });

    if (!existing) {
      const seedDoc = {
        _id: DOC_ID,
        ...defaults,
        updatedAt: new Date().toISOString(),
      };
      await col.insertOne(seedDoc);
      return { data: mergeWithDefaults(seedDoc), source: 'mongodb', dbConnected: true };
    }

    return { data: mergeWithDefaults(existing), source: 'mongodb', dbConnected: true };
  } catch (err) {
    console.warn('MongoDB read failed, using JSON fallback:', err.message);
    return {
      data: defaults,
      source: 'fallback-error',
      dbConnected: false,
      dbError: err.message,
    };
  }
}

export async function savePortfolioDocument(payload) {
  const db = await getMongoDb();
  if (!db) {
    throw new Error('MONGODB_URI belum dikonfigurasi di .env.local / Environment Variables.');
  }

  const normalized = mergeWithDefaults(payload);
  const nextDoc = {
    ...normalized,
    updatedAt: new Date().toISOString(),
  };

  const col = db.collection(COLLECTION_NAME);
  await col.updateOne(
    { _id: DOC_ID },
    { $set: nextDoc },
    { upsert: true }
  );

  return nextDoc;
}

export async function resetPortfolioDocumentFromJson() {
  const defaults = buildDefaultPortfolio();
  return savePortfolioDocument(defaults);
}

export async function getLocalizedPortfolio(locale = 'id') {
  const lang = locale === 'en' ? 'en' : 'id';
  const { data } = await getPortfolioDocument();
  const localeContent = data.locales[lang] || data.locales.id;
  const settings = data.settings;
  const skills = data.skills || [];

  const currentYear = new Date().getFullYear();
  const startYear = Number(settings.careerStartYear) || 2022;
  const yearsOfExperience = Math.max(1, currentYear - startYear);

  const projectsCompleted = Number(settings.projectsCompleted ?? 15);
  const technologiesUsed = skills.length;

  let githubCommits = 0;
  if (settings.useLiveGithubCommits !== false) {
    githubCommits = await getGithubLifetimeCommits(settings.githubUsername || 'NafiAdiansyah');
  }
  const codeCommits = githubCommits + (Number(settings.codeCommitsBase) || 0);

  const labels = localeContent.statsLabels || {
    experience: lang === 'id' ? 'Tahun Pengalaman' : 'Years of Experience',
    projects: lang === 'id' ? 'Proyek Selesai' : 'Projects Completed',
    technologies: lang === 'id' ? 'Teknologi Digunakan' : 'Technologies Used',
    commits: 'Code Commits',
  };

  const stats = [
    { num: yearsOfExperience, text: labels.experience },
    { num: projectsCompleted, text: labels.projects },
    { num: technologiesUsed, text: labels.technologies },
    { num: codeCommits, text: labels.commits },
  ];

  return {
    locale: lang,
    settings,
    skills,
    home: localeContent.home,
    services: localeContent.services,
    resume: localeContent.resume,
    projects: localeContent.projects,
    contact: localeContent.contact,
    stats,
  };
}
