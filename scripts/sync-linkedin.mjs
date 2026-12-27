import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const ID_JSON_PATH = path.join(ROOT_DIR, 'messages', 'id.json');
const EN_JSON_PATH = path.join(ROOT_DIR, 'messages', 'en.json');

const MONTHS_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const MONTH_LOOKUP = {
  jan: 1, january: 1, januari: 1,
  feb: 2, february: 2, februari: 2,
  mar: 3, march: 3, maret: 3,
  apr: 4, april: 4,
  may: 5, mei: 5,
  jun: 6, june: 6, juni: 6,
  jul: 7, july: 7, juli: 7,
  aug: 8, august: 8, agustus: 8, agt: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, okt: 10, oktober: 10,
  nov: 11, november: 11,
  dec: 12, december: 12, des: 12, desember: 12,
};

/**
 * Parse RFC 4180 CSV text (supports quoted commas and multiline fields).
 */
function parseCsv(text) {
  const clean = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell !== ''));
  if (nonEmptyRows.length === 0) return [];

  const headers = nonEmptyRows[0];
  return nonEmptyRows.slice(1).map((values) => {
    const record = {};
    headers.forEach((header, idx) => {
      record[header] = values[idx] ?? '';
    });
    return record;
  });
}

/**
 * Parse LinkedIn date strings like "Apr 2026", "2026-04", or "2021".
 */
function parseLinkedInDate(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;

  // Format: YYYY-MM or YYYY-MM-DD
  const isoMatch = trimmed.match(/^(\d{4})-(\d{1,2})(?:-\d{1,2})?$/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Math.min(12, Math.max(1, Number(isoMatch[2])));
    return { year, month };
  }

  // Format: "Apr 2026" / "April 2026"
  const monthYearMatch = trimmed.match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (monthYearMatch) {
    const month = MONTH_LOOKUP[monthYearMatch[1].toLowerCase()];
    const year = Number(monthYearMatch[2]);
    if (month && year) return { year, month };
  }

  // Format: "2021"
  const yearOnlyMatch = trimmed.match(/^(\d{4})$/);
  if (yearOnlyMatch) {
    return { year: Number(yearOnlyMatch[1]), month: null };
  }

  return null;
}

function formatMonthYear(parsed, locale) {
  if (!parsed) return '';
  if (!parsed.month) return String(parsed.year);
  const names = locale === 'id' ? MONTHS_ID : MONTHS_EN;
  return `${names[parsed.month - 1]} ${parsed.year}`;
}

function formatDateRange(startRaw, endRaw, locale) {
  const start = parseLinkedInDate(startRaw);
  const end = parseLinkedInDate(endRaw);
  const startStr = start ? formatMonthYear(start, locale) : startRaw;
  const endStr = end
    ? formatMonthYear(end, locale)
    : locale === 'id'
      ? 'Sekarang'
      : 'Present';
  if (!startStr) return endStr;
  return `${startStr} – ${endStr}`;
}

function toSortDate(startRaw) {
  const parsed = parseLinkedInDate(startRaw);
  if (!parsed) return '0000-00';
  const mm = String(parsed.month || 1).padStart(2, '0');
  return `${parsed.year}-${mm}`;
}

function normalizeKey(company, position) {
  const norm = (str) =>
    (str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  return `${norm(company)}::${norm(position)}`;
}

function buildExperienceEntries(records, existingItems, locale, replaceDesc) {
  const existingMap = new Map();
  for (const item of existingItems || []) {
    existingMap.set(normalizeKey(item.company, item.position), item);
  }

  const mapped = records
    .filter((r) => r['Company Name'] || r['Title'])
    .map((r) => {
      const company = (r['Company Name'] || '').trim();
      const position = (r['Title'] || '').trim();
      const startedOn = r['Started On'] || '';
      const finishedOn = r['Finished On'] || '';
      const csvDesc = (r['Description'] || '').replace(/\s+/g, ' ').trim();

      const match = existingMap.get(normalizeKey(company, position));
      const desc =
        !replaceDesc && match?.desc
          ? match.desc
          : csvDesc || match?.desc || '';

      return {
        company,
        position,
        time: formatDateRange(startedOn, finishedOn, locale),
        sortDate: toSortDate(startedOn),
        desc,
      };
    });

  mapped.sort((a, b) => b.sortDate.localeCompare(a.sortDate));
  return mapped;
}

function buildEducationEntries(records, existingItems, locale) {
  return records
    .filter((r) => r['School Name'])
    .map((r) => {
      const institution = (r['School Name'] || '').trim();
      const degree = (r['Degree Name'] || '').trim();
      const notes = (r['Notes'] || '').trim();
      const startDate = r['Start Date'] || '';
      const endDate = r['End Date'] || '';

      let position = degree || 'Bachelor';
      if (notes && !position.toLowerCase().includes('ipk') && !position.toLowerCase().includes('gpa')) {
        const gpaMatch = notes.match(/(?:ipk|gpa)\s*[:\-]?\s*([0-9.,/]+)/i);
        if (gpaMatch) {
          position = `${position} (${locale === 'id' ? 'IPK' : 'GPA'} ${gpaMatch[1]})`;
        }
      }

      const existing = (existingItems || []).find(
        (e) => e.institution?.toLowerCase() === institution.toLowerCase()
      );

      return {
        institution,
        position: existing?.position && !degree ? existing.position : position,
        time: formatDateRange(startDate, endDate, locale),
      };
    });
}

function detectCsvType(records) {
  if (!records || records.length === 0) return 'empty';
  const keys = Object.keys(records[0]);
  if (keys.includes('Company Name') && keys.includes('Title')) return 'positions';
  if (keys.includes('School Name')) return 'education';
  if (keys.includes('First Name') && (keys.includes('Headline') || keys.includes('Summary'))) {
    return 'profile';
  }
  return 'unknown';
}

function cleanQuotes(str) {
  return (str || '').replace(/^[“"]|[”"]$/g, '').trim();
}

function resolveInputFiles(targetPath) {
  if (!targetPath) {
    throw new Error(
      'Path file/folder LinkedIn export wajib diisi.\nContoh: npm run sync:linkedin -- "C:\\Users\\USER\\Downloads\\LinkedInDataExport"'
    );
  }

  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Path tidak ditemukan: ${resolved}`);
  }

  const stat = fs.statSync(resolved);
  if (stat.isDirectory()) {
    const positionsFile = path.join(resolved, 'Positions.csv');
    const educationFile = path.join(resolved, 'Education.csv');
    const profileFile = path.join(resolved, 'Profile.csv');
    return {
      positionsPath: fs.existsSync(positionsFile) ? positionsFile : null,
      educationPath: fs.existsSync(educationFile) ? educationFile : null,
      profilePath: fs.existsSync(profileFile) ? profileFile : null,
    };
  }

  const dir = path.dirname(resolved);
  const base = path.basename(resolved).toLowerCase();

  if (base.endsWith('.csv')) {
    const records = parseCsv(fs.readFileSync(resolved, 'utf8'));
    const csvType = detectCsvType(records);

    const positionsSibling = path.join(dir, 'Positions.csv');
    const educationSibling = path.join(dir, 'Education.csv');
    const profileSibling = path.join(dir, 'Profile.csv');

    if (csvType === 'positions') {
      return {
        positionsPath: resolved,
        educationPath: fs.existsSync(educationSibling) ? educationSibling : null,
        profilePath: fs.existsSync(profileSibling) ? profileSibling : null,
      };
    }

    if (csvType === 'education') {
      return {
        positionsPath: fs.existsSync(positionsSibling) ? positionsSibling : null,
        educationPath: resolved,
        profilePath: fs.existsSync(profileSibling) ? profileSibling : null,
      };
    }

    if (csvType === 'profile') {
      return {
        positionsPath: fs.existsSync(positionsSibling) ? positionsSibling : null,
        educationPath: fs.existsSync(educationSibling) ? educationSibling : null,
        profilePath: resolved,
      };
    }

    throw new Error(
      `Kolom CSV di ${path.basename(resolved)} tidak dikenali sebagai Positions.csv, Education.csv, atau Profile.csv LinkedIn.`
    );
  }

  throw new Error('Format tidak didukung. Gunakan folder export LinkedIn atau file CSV LinkedIn (Positions.csv / Education.csv / Profile.csv).');
}

function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const replaceDesc = args.includes('--replace');
  const syncProfile = args.includes('--sync-profile');
  const targetArg = args.find((a) => !a.startsWith('--'));

  const { positionsPath, educationPath, profilePath } = resolveInputFiles(targetArg);
  if (!positionsPath && !educationPath && !profilePath) {
    throw new Error('Tidak ditemukan file Positions.csv, Education.csv, atau Profile.csv di lokasi tersebut.');
  }

  const idData = JSON.parse(fs.readFileSync(ID_JSON_PATH, 'utf8'));
  const enData = JSON.parse(fs.readFileSync(EN_JSON_PATH, 'utf8'));

  let expCount = 0;
  let eduCount = 0;
  let profileInfo = null;

  if (positionsPath) {
    const csvText = fs.readFileSync(positionsPath, 'utf8');
    const records = parseCsv(csvText);
    const nextExpId = buildExperienceEntries(
      records,
      idData.resume.experience.items,
      'id',
      replaceDesc
    );
    const nextExpEn = buildExperienceEntries(
      records,
      enData.resume.experience.items,
      'en',
      replaceDesc
    );
    if (nextExpId.length > 0) {
      idData.resume.experience.items = nextExpId;
      enData.resume.experience.items = nextExpEn;
      expCount = nextExpId.length;
    }
  }

  if (educationPath) {
    const csvText = fs.readFileSync(educationPath, 'utf8');
    const records = parseCsv(csvText);
    const nextEduId = buildEducationEntries(records, idData.resume.education.items, 'id');
    const nextEduEn = buildEducationEntries(records, enData.resume.education.items, 'en');
    if (nextEduId.length > 0) {
      idData.resume.education.items = nextEduId;
      enData.resume.education.items = nextEduEn;
      eduCount = nextEduId.length;
    }
  }

  if (profilePath) {
    const csvText = fs.readFileSync(profilePath, 'utf8');
    const records = parseCsv(csvText);
    if (records.length > 0) {
      const p = records[0];
      profileInfo = {
        name: `${(p['First Name'] || '').trim()} ${(p['Last Name'] || '').trim()}`.trim(),
        headline: cleanQuotes(p['Headline']),
        summary: cleanQuotes(p['Summary']),
        location: (p['Geo Location'] || p['Address'] || '').trim(),
      };
      if (syncProfile) {
        if (profileInfo.headline) {
          enData.home.role = profileInfo.headline;
        }
        if (profileInfo.summary) {
          enData.resume.about.desc = profileInfo.summary;
        }
      }
    }
  }

  if (dryRun) {
    console.log('[DRY RUN] Preview hasil sinkronisasi LinkedIn (tidak menulis file):');
    if (profileInfo) {
      console.log('\nProfile (terdeteksi dari Profile.csv):');
      console.log(JSON.stringify(profileInfo, null, 2));
      if (!positionsPath) {
        console.log(
          '\nCatatan: Profile.csv hanya berisi info profil/bio, BUKAN daftar pengalaman kerja.\n' +
          'Untuk sinkronisasi pengalaman kerja, silakan minta/ekspor file Positions.csv dari LinkedIn\n' +
          '(Settings & Privacy -> Data privacy -> Get a copy of your data -> centang Positions & Education).'
        );
      }
    }
    if (positionsPath) {
      console.log(`\nExperience (${expCount} item):`);
      console.log(JSON.stringify(idData.resume.experience.items, null, 2));
    }
    if (educationPath) {
      console.log(`\nEducation (${eduCount} item):`);
      console.log(JSON.stringify(idData.resume.education.items, null, 2));
    }
    return;
  }

  if (!positionsPath && !educationPath && !syncProfile) {
    console.log(
      'Tidak ada perubahan ditulis karena hanya Profile.csv yang ditemukan (tanpa Positions.csv / Education.csv).\n' +
      'Untuk pengalaman kerja, ekspor Positions.csv dari LinkedIn. Untuk ikut menerapkan Headline/Summary dari Profile.csv ke en.json, tambahkan flag --sync-profile.'
    );
    return;
  }

  fs.writeFileSync(ID_JSON_PATH, `${JSON.stringify(idData, null, 4)}\n`, 'utf8');
  fs.writeFileSync(EN_JSON_PATH, `${JSON.stringify(enData, null, 4)}\n`, 'utf8');

  console.log('Sinkronisasi LinkedIn selesai:');
  if (positionsPath) console.log(`- Experience diperbarui (${expCount} item) dari ${positionsPath}`);
  if (educationPath) console.log(`- Education diperbarui (${eduCount} item) dari ${educationPath}`);
  if (profilePath && syncProfile) console.log(`- Profile (role & summary EN) diperbarui dari ${profilePath}`);
  console.log('- File terupdate: messages/id.json & messages/en.json');
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
