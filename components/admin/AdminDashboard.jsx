'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import ThemeSwitcher from '@/components/ThemeSwitcher';
import { SKILL_ICON_OPTIONS } from '@/lib/portfolio-defaults';
import {
  FiSave,
  FiLogOut,
  FiPlus,
  FiTrash2,
  FiRefreshCw,
  FiExternalLink,
  FiUpload,
  FiLock,
  FiDatabase,
} from 'react-icons/fi';

const TABS = [
  { id: 'settings', label: 'Settings & Stats' },
  { id: 'home', label: 'Home & About' },
  { id: 'services', label: 'Services' },
  { id: 'resume', label: 'Experience & Edu' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
];

const SOCIAL_PLATFORMS = ['github', 'linkedin', 'instagram', 'website', 'email', 'youtube', 'twitter'];

function FieldLabel({ children, hint }) {
  return (
    <label className="block text-xs font-semibold uppercase tracking-wider text-primary-text/75 mb-1.5">
      {children}
      {hint && <span className="ml-2 font-normal normal-case text-primary-text/50">({hint})</span>}
    </label>
  );
}

export default function AdminDashboard() {
  const [authStatus, setAuthStatus] = useState({
    loading: true,
    configured: false,
    authenticated: false,
    dbConfigured: false,
    cloudinaryConfigured: false,
  });
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [portfolio, setPortfolio] = useState(null);
  const [dataSource, setDataSource] = useState('');
  const [dbError, setDbError] = useState('');
  const [activeTab, setActiveTab] = useState('settings');
  const [editLocale, setEditLocale] = useState('id');
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState('');
  const [banner, setBanner] = useState(null);

  const showBanner = (type, text) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 5000);
  };

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth');
      const json = await res.json();
      setAuthStatus({ loading: false, ...json });
    } catch {
      setAuthStatus((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  const fetchPortfolio = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/portfolio');
      if (!res.ok) return;
      const json = await res.json();
      setPortfolio(json.data);
      setDataSource(json.source);
      setDbError(json.dbError || '');
    } catch {
      showBanner('error', 'Gagal memuat data portofolio.');
    }
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (authStatus.authenticated) {
      fetchPortfolio();
    }
  }, [authStatus.authenticated, fetchPortfolio]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setAuthError(json.error || 'Login gagal');
      return;
    }
    setPassword('');
    await fetchAuthStatus();
  };

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    setPortfolio(null);
    await fetchAuthStatus();
  };

  const handleSave = async () => {
    if (!portfolio) return;
    setSaving(true);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(portfolio),
      });
      const json = await res.json();
      if (!res.ok) {
        showBanner('error', json.error || 'Gagal menyimpan perubahan.');
      } else {
        setPortfolio(json.data);
        setDataSource('mongodb');
        showBanner('success', 'Berhasil disimpan ke MongoDB & halaman publik diperbarui!');
      }
    } catch {
      showBanner('error', 'Terjadi kesalahan saat menyimpan.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetFromJson = async () => {
    if (!window.confirm('Timpa isi database MongoDB dengan data default dari messages/id.json & en.json?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/admin/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reset' }),
      });
      const json = await res.json();
      if (!res.ok) {
        showBanner('error', json.error || 'Gagal reset data.');
      } else {
        setPortfolio(json.data);
        setDataSource('mongodb');
        showBanner('success', 'Database berhasil disinkronkan ulang dari file JSON.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleFileUpload = async (file, key, onSuccess) => {
    if (!file) return;
    setUploadingKey(key);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('folder', 'portfolio');
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        showBanner('error', json.error || 'Upload gagal.');
      } else {
        onSuccess(json.url);
        showBanner('success', 'File berhasil diupload ke Cloudinary!');
      }
    } catch {
      showBanner('error', 'Gagal mengupload file.');
    } finally {
      setUploadingKey('');
    }
  };

  const updateSettings = (patch) => {
    setPortfolio((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const updateLocaleSection = (section, updater) => {
    setPortfolio((prev) => {
      const currentLocaleData = prev.locales[editLocale];
      const nextSection =
        typeof updater === 'function' ? updater(currentLocaleData[section]) : updater;
      return {
        ...prev,
        locales: {
          ...prev.locales,
          [editLocale]: {
            ...currentLocaleData,
            [section]: nextSection,
          },
        },
      };
    });
  };

  if (authStatus.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="sku-panel px-8 py-6 text-sm text-primary-text/75">Memuat Admin CMS...</div>
      </div>
    );
  }

  if (!authStatus.authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="sku-panel w-full max-w-md p-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="sku-icon-badge w-11 h-11 rounded-2xl flex items-center justify-center text-accent text-xl">
                <FiLock />
              </div>
              <div>
                <h1 className="text-xl font-bold text-primary-text sku-emboss">Portfolio Admin</h1>
                <p className="text-xs text-primary-text/60">MongoDB Content Management</p>
              </div>
            </div>
            <ThemeSwitcher />
          </div>

          {!authStatus.configured ? (
            <div className="sku-input p-4 text-xs leading-relaxed text-primary-text/80 space-y-2">
              <p className="font-semibold text-accent">Setup Environment Variables (.env.local):</p>
              <pre className="overflow-x-auto text-[11px] bg-black/15 p-3 rounded-lg">
{`MONGODB_URI=mongodb+srv://...
MONGODB_DB=portfolio
ADMIN_PASSWORD=password_rahasia_anda
GITHUB_TOKEN=ghp_opsional`}
              </pre>
              <p>Setelah menambahkan ke <code>.env.local</code>, restart <code>npm run dev</code> lalu refresh halaman ini.</p>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div>
                <FieldLabel>Admin Password</FieldLabel>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan ADMIN_PASSWORD"
                  required
                />
              </div>
              {authError && <p className="text-xs text-red-400 font-medium">{authError}</p>}
              <Button type="submit" size="md" className="w-full">
                Masuk ke Dashboard
              </Button>
            </form>
          )}

          <Link href="/id" className="text-center text-xs text-primary-text/60 hover:text-accent">
            ← Kembali ke Website
          </Link>
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="sku-panel px-8 py-6 text-sm text-primary-text/75">Mengambil data dari MongoDB...</div>
      </div>
    );
  }

  const loc = portfolio.locales[editLocale];
  const yearsAuto = Math.max(1, new Date().getFullYear() - (Number(portfolio.settings.careerStartYear) || 2022));

  return (
    <div className="min-h-screen pb-16">
      {/* Top Admin Header */}
      <header className="sku-header sticky top-0 z-50 py-4 px-4 xl:px-8">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-bold text-primary-text sku-emboss">
              Nafi'<span className="text-accent">.</span> CMS
            </h1>
            <span className="sku-pill px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5">
              <FiDatabase className="text-accent" />
              {dataSource === 'mongodb'
                ? 'MongoDB Connected'
                : dataSource === 'fallback-error'
                  ? 'Fallback JSON (Koneksi MongoDB Gagal)'
                  : 'Fallback JSON (MONGODB_URI belum diset)'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeSwitcher />
            <Link
              href="/id"
              target="_blank"
              className="sku-pill px-3.5 py-2 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 hover:text-accent"
            >
              <span>Lihat Web</span>
              <FiExternalLink />
            </Link>
            <Button
              type="button"
              variant="outline"
              size="default"
              onClick={handleResetFromJson}
              disabled={saving || !authStatus.dbConfigured}
              className="px-4 h-10 text-xs gap-1.5"
            >
              <FiRefreshCw />
              <span>Seed JSON</span>
            </Button>
            <Button
              type="button"
              size="default"
              onClick={handleSave}
              disabled={saving || !authStatus.dbConfigured}
              className="px-5 h-10 text-xs gap-1.5"
            >
              <FiSave />
              <span>{saving ? 'Menyimpan...' : 'Simpan ke MongoDB'}</span>
            </Button>
            <button
              type="button"
              onClick={handleLogout}
              className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-primary-text hover:text-red-400"
              title="Logout"
            >
              <FiLogOut />
            </button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 pt-6 space-y-6">
        {banner && (
          <div
            className={`sku-panel px-5 py-3 text-sm font-medium ${
              banner.type === 'error' ? 'border-red-400/50 text-red-400' : 'border-accent/60 text-accent'
            }`}
          >
            {banner.text}
          </div>
        )}

        {!authStatus.dbConfigured && (
          <div className="sku-panel p-4 text-xs text-amber-400 border-amber-400/40">
            <strong>Perhatian:</strong> <code>MONGODB_URI</code> belum terdeteksi di environment variables.
            Anda bisa melihat preview form di bawah, namun tombol <strong>Simpan ke MongoDB</strong> membutuhkan <code>MONGODB_URI</code> di <code>.env.local</code>.
          </div>
        )}

        {authStatus.dbConfigured && dataSource === 'fallback-error' && (
          <div className="sku-panel p-4 text-xs text-red-400 border-red-400/40">
            <strong>Koneksi MongoDB Gagal:</strong> {dbError || 'Tidak dapat terhubung ke MongoDB.'}
          </div>
        )}

        {/* Navigation Tabs + Locale Selector */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="sku-tabs-list flex flex-wrap gap-2">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activeTab === tab.id
                    ? 'sku-btn-accent text-white'
                    : 'text-primary-text/75 hover:text-primary-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            <span className="text-xs text-primary-text/60">Bahasa Konten:</span>
            <div className="sku-tabs-list flex gap-1 p-1">
              {['id', 'en'].map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setEditLocale(lang)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase ${
                    editLocale === lang ? 'sku-btn-accent text-white' : 'text-primary-text/65'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* TAB 1: SETTINGS & STATS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="sku-panel p-6 space-y-4">
              <h2 className="text-lg font-bold sku-emboss">Link CV, Foto & Kontak Form</h2>

              <div>
                <FieldLabel hint="Google Drive / PDF URL">Link Download CV</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    value={portfolio.settings.cvUrl}
                    onChange={(e) => updateSettings({ cvUrl: e.target.value })}
                    placeholder="https://drive.google.com/..."
                  />
                  {authStatus.cloudinaryConfigured && (
                    <label className="sku-btn px-3 rounded-xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap">
                      <FiUpload />
                      <span>{uploadingKey === 'cv' ? '...' : 'PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], 'cv', (url) =>
                            updateSettings({ cvUrl: url })
                          )
                        }
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <FieldLabel hint="/assets/Profile.png atau URL">Foto Profil</FieldLabel>
                <div className="flex gap-2">
                  <Input
                    value={portfolio.settings.profileImage}
                    onChange={(e) => updateSettings({ profileImage: e.target.value })}
                    placeholder="/assets/Profile.png"
                  />
                  {authStatus.cloudinaryConfigured && (
                    <label className="sku-btn px-3 rounded-xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap">
                      <FiUpload />
                      <span>{uploadingKey === 'profile' ? '...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], 'profile', (url) =>
                            updateSettings({ profileImage: url })
                          )
                        }
                      />
                    </label>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>GitHub Username</FieldLabel>
                  <Input
                    value={portfolio.settings.githubUsername}
                    onChange={(e) => updateSettings({ githubUsername: e.target.value })}
                  />
                </div>
                <div>
                  <FieldLabel>Email FormSubmit</FieldLabel>
                  <Input
                    value={portfolio.settings.contactFormEmail}
                    onChange={(e) => updateSettings({ contactFormEmail: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <FieldLabel>Redirect Setelah Kirim Pesan</FieldLabel>
                <Input
                  value={portfolio.settings.contactFormRedirect}
                  onChange={(e) => updateSettings({ contactFormRedirect: e.target.value })}
                />
              </div>
            </div>

            <div className="sku-panel p-6 space-y-4">
              <h2 className="text-lg font-bold sku-emboss">Pengaturan Stats Dinamis</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel hint={`Otomatis -> ${yearsAuto}+ Tahun`}>
                    Tahun Mulai Karier
                  </FieldLabel>
                  <Input
                    type="number"
                    value={portfolio.settings.careerStartYear}
                    onChange={(e) =>
                      updateSettings({ careerStartYear: Number(e.target.value) || 2022 })
                    }
                  />
                </div>
                <div>
                  <FieldLabel hint="Manual (termasuk non-showcase)">
                    Projects Completed
                  </FieldLabel>
                  <Input
                    type="number"
                    value={portfolio.settings.projectsCompleted}
                    onChange={(e) =>
                      updateSettings({ projectsCompleted: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              <div className="sku-input p-3.5 text-xs flex items-center justify-between">
                <span>Technologies Used (otomatis dari tab Skills)</span>
                <strong className="text-accent text-sm">{portfolio.skills.length}+</strong>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <label className="sku-input px-4 h-[48px] flex items-center gap-3 cursor-pointer text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={portfolio.settings.useLiveGithubCommits !== false}
                    onChange={(e) => updateSettings({ useLiveGithubCommits: e.target.checked })}
                    className="accent-[#4B70F5] w-4 h-4"
                  />
                  <span>Code Commits Live dari GitHub</span>
                </label>
                <div>
                  <FieldLabel hint="Tambahan manual / offset">Base Code Commits</FieldLabel>
                  <Input
                    type="number"
                    value={portfolio.settings.codeCommitsBase}
                    onChange={(e) =>
                      updateSettings({ codeCommitsBase: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>

              {/* Social Links */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <FieldLabel>Social Media Links</FieldLabel>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        socials: [...portfolio.settings.socials, { platform: 'website', url: '' }],
                      })
                    }
                    className="text-xs text-accent font-semibold inline-flex items-center gap-1"
                  >
                    <FiPlus /> Tambah
                  </button>
                </div>
                {portfolio.settings.socials.map((soc, idx) => (
                  <div key={idx} className="flex gap-2 items-center">
                    <select
                      value={soc.platform}
                      onChange={(e) => {
                        const next = [...portfolio.settings.socials];
                        next[idx] = { ...next[idx], platform: e.target.value };
                        updateSettings({ socials: next });
                      }}
                      className="sku-input h-[48px] px-3 text-xs text-primary-text"
                    >
                      {SOCIAL_PLATFORMS.map((p) => (
                        <option key={p} value={p} className="bg-[#0f172a] text-white">
                          {p}
                        </option>
                      ))}
                    </select>
                    <Input
                      value={soc.url}
                      onChange={(e) => {
                        const next = [...portfolio.settings.socials];
                        next[idx] = { ...next[idx], url: e.target.value };
                        updateSettings({ socials: next });
                      }}
                      placeholder="https://..."
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateSettings({
                          socials: portfolio.settings.socials.filter((_, i) => i !== idx),
                        })
                      }
                      className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: HOME & ABOUT */}
        {activeTab === 'home' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="sku-panel p-6 space-y-4">
              <h2 className="text-lg font-bold sku-emboss">Hero Section ({editLocale.toUpperCase()})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Role / Title</FieldLabel>
                  <Input
                    value={loc.home.role}
                    onChange={(e) =>
                      updateLocaleSection('home', (h) => ({ ...h, role: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel>Greeting</FieldLabel>
                  <Input
                    value={loc.home.greeting}
                    onChange={(e) =>
                      updateLocaleSection('home', (h) => ({ ...h, greeting: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Nama Lengkap</FieldLabel>
                  <Input
                    value={loc.home.name}
                    onChange={(e) =>
                      updateLocaleSection('home', (h) => ({ ...h, name: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <FieldLabel>Label Tombol CV</FieldLabel>
                  <Input
                    value={loc.home.downloadCV}
                    onChange={(e) =>
                      updateLocaleSection('home', (h) => ({ ...h, downloadCV: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div>
                <FieldLabel>Deskripsi Paragraf 1</FieldLabel>
                <Textarea
                  className="h-28"
                  value={loc.home.description}
                  onChange={(e) =>
                    updateLocaleSection('home', (h) => ({ ...h, description: e.target.value }))
                  }
                />
              </div>
              <div>
                <FieldLabel>Deskripsi Paragraf 2</FieldLabel>
                <Textarea
                  className="h-28"
                  value={loc.home.descriptionPart2}
                  onChange={(e) =>
                    updateLocaleSection('home', (h) => ({ ...h, descriptionPart2: e.target.value }))
                  }
                />
              </div>
            </div>

            <div className="sku-panel p-6 space-y-4">
              <h2 className="text-lg font-bold sku-emboss">About Me & Labels ({editLocale.toUpperCase()})</h2>
              <div>
                <FieldLabel>Judul About Me</FieldLabel>
                <Input
                  value={loc.resume.about.title}
                  onChange={(e) =>
                    updateLocaleSection('resume', (r) => ({
                      ...r,
                      about: { ...r.about, title: e.target.value },
                    }))
                  }
                />
              </div>
              <div>
                <FieldLabel>Deskripsi About Me</FieldLabel>
                <Textarea
                  className="h-28"
                  value={loc.resume.about.desc}
                  onChange={(e) =>
                    updateLocaleSection('resume', (r) => ({
                      ...r,
                      about: { ...r.about, desc: e.target.value },
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FieldLabel>Biodata Singkat</FieldLabel>
                  <button
                    type="button"
                    onClick={() =>
                      updateLocaleSection('resume', (r) => ({
                        ...r,
                        about: {
                          ...r.about,
                          info: [...r.about.info, { fieldName: 'Label :', fieldValue: '' }],
                        },
                      }))
                    }
                    className="text-xs text-accent font-semibold inline-flex items-center gap-1"
                  >
                    <FiPlus /> Tambah Baris
                  </button>
                </div>
                {loc.resume.about.info.map((row, idx) => (
                  <div key={idx} className="flex gap-2">
                    <Input
                      value={row.fieldName}
                      onChange={(e) => {
                        const info = [...loc.resume.about.info];
                        info[idx] = { ...info[idx], fieldName: e.target.value };
                        updateLocaleSection('resume', (r) => ({ ...r, about: { ...r.about, info } }));
                      }}
                    />
                    <Input
                      value={row.fieldValue}
                      onChange={(e) => {
                        const info = [...loc.resume.about.info];
                        info[idx] = { ...info[idx], fieldValue: e.target.value };
                        updateLocaleSection('resume', (r) => ({ ...r, about: { ...r.about, info } }));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const info = loc.resume.about.info.filter((_, i) => i !== idx);
                        updateLocaleSection('resume', (r) => ({ ...r, about: { ...r.about, info } }));
                      }}
                      className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: SERVICES */}
        {activeTab === 'services' && (
          <div className="sku-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold sku-emboss">Layanan ({editLocale.toUpperCase()})</h2>
              <Button
                type="button"
                size="default"
                onClick={() =>
                  updateLocaleSection('services', (s) => ({
                    ...s,
                    items: [
                      ...s.items,
                      {
                        num: String(s.items.length + 1).padStart(2, '0'),
                        title: 'Layanan Baru',
                        description: '',
                      },
                    ],
                  }))
                }
                className="h-9 px-4 text-xs gap-1.5"
              >
                <FiPlus /> Tambah Layanan
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {loc.services.items.map((srv, idx) => (
                <div key={idx} className="sku-raised p-4 space-y-3">
                  <div className="flex gap-2 items-center">
                    <Input
                      className="w-20"
                      value={srv.num}
                      onChange={(e) => {
                        const items = [...loc.services.items];
                        items[idx] = { ...items[idx], num: e.target.value };
                        updateLocaleSection('services', (s) => ({ ...s, items }));
                      }}
                    />
                    <Input
                      value={srv.title}
                      onChange={(e) => {
                        const items = [...loc.services.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        updateLocaleSection('services', (s) => ({ ...s, items }));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const items = loc.services.items.filter((_, i) => i !== idx);
                        updateLocaleSection('services', (s) => ({ ...s, items }));
                      }}
                      className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                  <Textarea
                    className="h-24"
                    value={srv.description}
                    onChange={(e) => {
                      const items = [...loc.services.items];
                      items[idx] = { ...items[idx], description: e.target.value };
                      updateLocaleSection('services', (s) => ({ ...s, items }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: EXPERIENCE & EDUCATION */}
        {activeTab === 'resume' && (
          <div className="space-y-6">
            <div className="sku-panel p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold sku-emboss">Pengalaman Kerja ({editLocale.toUpperCase()})</h2>
                <Button
                  type="button"
                  size="default"
                  onClick={() =>
                    updateLocaleSection('resume', (r) => ({
                      ...r,
                      experience: {
                        ...r.experience,
                        items: [
                          {
                            company: 'Nama Perusahaan',
                            position: 'Posisi',
                            time: 'Bulan Tahun – Sekarang',
                            sortDate: new Date().toISOString().slice(0, 7),
                            desc: '',
                          },
                          ...r.experience.items,
                        ],
                      },
                    }))
                  }
                  className="h-9 px-4 text-xs gap-1.5"
                >
                  <FiPlus /> Tambah Experience
                </Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {loc.resume.experience.items.map((exp, idx) => (
                  <div key={idx} className="sku-raised p-4 space-y-3">
                    <div className="flex justify-between items-center gap-2">
                      <Input
                        value={exp.company}
                        placeholder="Perusahaan"
                        onChange={(e) => {
                          const items = [...loc.resume.experience.items];
                          items[idx] = { ...items[idx], company: e.target.value };
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            experience: { ...r.experience, items },
                          }));
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const items = loc.resume.experience.items.filter((_, i) => i !== idx);
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            experience: { ...r.experience, items },
                          }));
                        }}
                        className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                    <Input
                      value={exp.position}
                      placeholder="Posisi / Role"
                      onChange={(e) => {
                        const items = [...loc.resume.experience.items];
                        items[idx] = { ...items[idx], position: e.target.value };
                        updateLocaleSection('resume', (r) => ({
                          ...r,
                          experience: { ...r.experience, items },
                        }));
                      }}
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <Input
                        value={exp.time}
                        placeholder="April 2026 – Sekarang"
                        onChange={(e) => {
                          const items = [...loc.resume.experience.items];
                          items[idx] = { ...items[idx], time: e.target.value };
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            experience: { ...r.experience, items },
                          }));
                        }}
                      />
                      <Input
                        value={exp.sortDate}
                        placeholder="YYYY-MM (untuk urutan)"
                        onChange={(e) => {
                          const items = [...loc.resume.experience.items];
                          items[idx] = { ...items[idx], sortDate: e.target.value };
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            experience: { ...r.experience, items },
                          }));
                        }}
                      />
                    </div>
                    <Textarea
                      className="h-24"
                      value={exp.desc}
                      placeholder="Deskripsi pekerjaan..."
                      onChange={(e) => {
                        const items = [...loc.resume.experience.items];
                        items[idx] = { ...items[idx], desc: e.target.value };
                        updateLocaleSection('resume', (r) => ({
                          ...r,
                          experience: { ...r.experience, items },
                        }));
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="sku-panel p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold sku-emboss">Pendidikan ({editLocale.toUpperCase()})</h2>
                <Button
                  type="button"
                  size="default"
                  onClick={() =>
                    updateLocaleSection('resume', (r) => ({
                      ...r,
                      education: {
                        ...r.education,
                        items: [
                          ...r.education.items,
                          { institution: 'Institusi', position: 'Gelar', time: '2021 – 2025' },
                        ],
                      },
                    }))
                  }
                  className="h-9 px-4 text-xs gap-1.5"
                >
                  <FiPlus /> Tambah Pendidikan
                </Button>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {loc.resume.education.items.map((edu, idx) => (
                  <div key={idx} className="sku-raised p-4 space-y-3">
                    <div className="flex gap-2">
                      <Input
                        value={edu.institution}
                        placeholder="Institusi"
                        onChange={(e) => {
                          const items = [...loc.resume.education.items];
                          items[idx] = { ...items[idx], institution: e.target.value };
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            education: { ...r.education, items },
                          }));
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const items = loc.resume.education.items.filter((_, i) => i !== idx);
                          updateLocaleSection('resume', (r) => ({
                            ...r,
                            education: { ...r.education, items },
                          }));
                        }}
                        className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                      >
                        <FiTrash2 />
                      </button>
                    </div>
                    <Input
                      value={edu.position}
                      placeholder="Jurusan / Gelar"
                      onChange={(e) => {
                        const items = [...loc.resume.education.items];
                        items[idx] = { ...items[idx], position: e.target.value };
                        updateLocaleSection('resume', (r) => ({
                          ...r,
                          education: { ...r.education, items },
                        }));
                      }}
                    />
                    <Input
                      value={edu.time}
                      placeholder="Periode"
                      onChange={(e) => {
                        const items = [...loc.resume.education.items];
                        items[idx] = { ...items[idx], time: e.target.value };
                        updateLocaleSection('resume', (r) => ({
                          ...r,
                          education: { ...r.education, items },
                        }));
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: SKILLS */}
        {activeTab === 'skills' && (
          <div className="sku-panel p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold sku-emboss">Skills ({portfolio.skills.length} item)</h2>
                <p className="text-xs text-primary-text/60">
                  Jumlah skill di sini otomatis menjadi angka stat <strong>Technologies Used</strong> di beranda.
                </p>
              </div>
              <Button
                type="button"
                size="default"
                onClick={() =>
                  setPortfolio((prev) => ({
                    ...prev,
                    skills: [...prev.skills, { name: 'New Skill', iconKey: 'code' }],
                  }))
                }
                className="h-9 px-4 text-xs gap-1.5"
              >
                <FiPlus /> Tambah Skill
              </Button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {portfolio.skills.map((skill, idx) => (
                <div key={idx} className="sku-raised p-3.5 flex items-center gap-2">
                  <Input
                    value={skill.name}
                    onChange={(e) => {
                      const next = [...portfolio.skills];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setPortfolio((prev) => ({ ...prev, skills: next }));
                    }}
                  />
                  <select
                    value={skill.iconKey}
                    onChange={(e) => {
                      const next = [...portfolio.skills];
                      next[idx] = { ...next[idx], iconKey: e.target.value };
                      setPortfolio((prev) => ({ ...prev, skills: next }));
                    }}
                    className="sku-input h-[48px] px-2.5 text-xs text-primary-text max-w-[130px]"
                  >
                    {SKILL_ICON_OPTIONS.map((opt) => (
                      <option key={opt.key} value={opt.key} className="bg-[#0f172a] text-white">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      setPortfolio((prev) => ({
                        ...prev,
                        skills: prev.skills.filter((_, i) => i !== idx),
                      }))
                    }
                    className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 6: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="sku-panel p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold sku-emboss">Showcase Projects ({editLocale.toUpperCase()})</h2>
              <Button
                type="button"
                size="default"
                onClick={() =>
                  updateLocaleSection('projects', (p) => ({
                    ...p,
                    items: [
                      {
                        num: String(p.items.length + 1).padStart(2, '0'),
                        category: 'Full Stack',
                        title: 'Proyek Baru',
                        desc: '',
                        stack: [{ name: 'Next.js' }, { name: 'MongoDB' }],
                        img: '/assets/projects/porto-PS.webp',
                        github: '#',
                        live: '#',
                      },
                      ...p.items,
                    ],
                  }))
                }
                className="h-9 px-4 text-xs gap-1.5"
              >
                <FiPlus /> Tambah Proyek
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {loc.projects.items.map((proj, idx) => (
                <div key={idx} className="sku-raised p-4 space-y-3">
                  <div className="flex gap-2">
                    <Input
                      className="w-20"
                      value={proj.num}
                      onChange={(e) => {
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], num: e.target.value };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                    <Input
                      value={proj.title}
                      placeholder="Judul Proyek"
                      onChange={(e) => {
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], title: e.target.value };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const items = loc.projects.items.filter((_, i) => i !== idx);
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                      className="sku-circle-btn w-10 h-10 rounded-full flex items-center justify-center text-red-400 flex-shrink-0"
                    >
                      <FiTrash2 />
                    </button>
                  </div>

                  <Input
                    value={proj.category}
                    placeholder="Kategori (Frontend / Full Stack)"
                    onChange={(e) => {
                      const items = [...loc.projects.items];
                      items[idx] = { ...items[idx], category: e.target.value };
                      updateLocaleSection('projects', (p) => ({ ...p, items }));
                    }}
                  />

                  <div className="flex gap-2">
                    <Input
                      value={proj.img}
                      placeholder="/assets/projects/..."
                      onChange={(e) => {
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], img: e.target.value };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                    {authStatus.cloudinaryConfigured && (
                      <label className="sku-btn px-3 rounded-xl flex items-center gap-1.5 text-xs font-semibold cursor-pointer whitespace-nowrap">
                        <FiUpload />
                        <span>{uploadingKey === `proj-${idx}` ? '...' : 'Img'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e.target.files?.[0], `proj-${idx}`, (url) => {
                              const items = [...loc.projects.items];
                              items[idx] = { ...items[idx], img: url };
                              updateLocaleSection('projects', (p) => ({ ...p, items }));
                            })
                          }
                        />
                      </label>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={proj.github}
                      placeholder="URL GitHub (# jika private)"
                      onChange={(e) => {
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], github: e.target.value };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                    <Input
                      value={proj.live}
                      placeholder="URL Live Demo"
                      onChange={(e) => {
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], live: e.target.value };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                  </div>

                  <div>
                    <FieldLabel hint="Pisahkan dengan koma">Tech Stack</FieldLabel>
                    <Input
                      value={(proj.stack || []).map((s) => s.name).join(', ')}
                      onChange={(e) => {
                        const stack = e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean)
                          .map((name) => ({ name }));
                        const items = [...loc.projects.items];
                        items[idx] = { ...items[idx], stack };
                        updateLocaleSection('projects', (p) => ({ ...p, items }));
                      }}
                    />
                  </div>

                  <Textarea
                    className="h-24"
                    value={proj.desc}
                    placeholder="Deskripsi proyek..."
                    onChange={(e) => {
                      const items = [...loc.projects.items];
                      items[idx] = { ...items[idx], desc: e.target.value };
                      updateLocaleSection('projects', (p) => ({ ...p, items }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 7: CONTACT */}
        {activeTab === 'contact' && (
          <div className="sku-panel p-6 space-y-4">
            <h2 className="text-lg font-bold sku-emboss">Section Kontak ({editLocale.toUpperCase()})</h2>
            <div>
              <FieldLabel>Judul</FieldLabel>
              <Input
                value={loc.contact.title}
                onChange={(e) =>
                  updateLocaleSection('contact', (c) => ({ ...c, title: e.target.value }))
                }
              />
            </div>
            <div>
              <FieldLabel>Deskripsi</FieldLabel>
              <Textarea
                className="h-24"
                value={loc.contact.description}
                onChange={(e) =>
                  updateLocaleSection('contact', (c) => ({ ...c, description: e.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <FieldLabel>Info Kontak (Telepon, Email, Lokasi)</FieldLabel>
              {loc.contact.info.map((row, idx) => (
                <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <Input
                    value={row.title}
                    onChange={(e) => {
                      const info = [...loc.contact.info];
                      info[idx] = { ...info[idx], title: e.target.value };
                      updateLocaleSection('contact', (c) => ({ ...c, info }));
                    }}
                  />
                  <Input
                    value={row.desc}
                    onChange={(e) => {
                      const info = [...loc.contact.info];
                      info[idx] = { ...info[idx], desc: e.target.value };
                      updateLocaleSection('contact', (c) => ({ ...c, info }));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
