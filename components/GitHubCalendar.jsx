'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { FaGithub } from 'react-icons/fa';
import { FiExternalLink, FiRefreshCw } from 'react-icons/fi';

const GITHUB_USERNAME = 'NafiAdiansyah';

const MONTHS_SHORT = {
  id: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

const WEEKDAYS_SHORT = {
  id: ['', 'Sen', '', 'Rab', '', 'Jum', ''],
  en: ['', 'Mon', '', 'Wed', '', 'Fri', ''],
};

const LEVEL_STYLES = {
  0: {
    background: 'var(--glass-cell-empty)',
    border: '1px solid var(--glass-border-subtle)',
    boxShadow: 'none',
  },
  1: {
    background: 'rgba(75, 112, 245, 0.28)',
    border: '1px solid rgba(75, 112, 245, 0.35)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.22)',
  },
  2: {
    background: 'rgba(75, 112, 245, 0.52)',
    border: '1px solid rgba(108, 140, 255, 0.5)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.3), 0 0 6px rgba(75, 112, 245, 0.22)',
  },
  3: {
    background: 'rgba(75, 112, 245, 0.78)',
    border: '1px solid rgba(138, 166, 255, 0.65)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.38), 0 0 10px rgba(75, 112, 245, 0.38)',
  },
  4: {
    background: 'linear-gradient(135deg, #7c9bff 0%, #4B70F5 100%)',
    border: '1px solid rgba(255, 255, 255, 0.55)',
    boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.5), 0 0 14px rgba(75, 112, 245, 0.58)',
  },
};

function groupIntoWeeks(contributions) {
  if (!contributions || contributions.length === 0) return [];

  const firstDate = new Date(`${contributions[0].date}T00:00:00`);
  const leadingEmptyDays = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getDay();

  const padded = [
    ...Array.from({ length: leadingEmptyDays }, () => null),
    ...contributions,
  ];

  const weeks = [];
  for (let i = 0; i < padded.length; i += 7) {
    const slice = padded.slice(i, i + 7);
    while (slice.length < 7) slice.push(null);
    weeks.push(slice);
  }
  return weeks;
}

function getMonthLabels(weeks, locale) {
  const names = MONTHS_SHORT[locale] || MONTHS_SHORT.en;
  const labels = [];
  let lastMonth = -1;
  let lastCol = -4;

  weeks.forEach((week, colIndex) => {
    const firstValidDay = week.find((d) => d !== null);
    if (!firstValidDay) return;

    const parsed = new Date(`${firstValidDay.date}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return;

    const month = parsed.getMonth();
    if (month !== lastMonth) {
      if (colIndex - lastCol >= 3) {
        labels.push({ colIndex, label: names[month] });
        lastCol = colIndex;
      }
      lastMonth = month;
    }
  });

  return labels;
}

function formatReadableDate(dateStr, locale) {
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export const GitHubCalendar = ({ username = 'NafiAdiansyah' }) => {
  const githubUsername = username || 'NafiAdiansyah';
  const t = useTranslations('githubCalendar');
  const params = useParams();
  const locale = params?.locale === 'en' ? 'en' : 'id';

  const yearOptions = useMemo(() => ['last', '2026', '2025', '2024'], []);
  const [selectedYear, setSelectedYear] = useState('last');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(null);

  const loadContributions = useCallback(async (year) => {
    setLoading(true);
    setError(null);
    setActiveDay(null);
    try {
      const res = await fetch(
        `/api/github-contributions?username=${encodeURIComponent(githubUsername)}&year=${year}`
      );
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      const json = await res.json();
      setData(json);
    } catch {
      setError(t('error'));
    } finally {
      setLoading(false);
    }
  }, [githubUsername, t]);

  useEffect(() => {
    loadContributions(selectedYear);
  }, [selectedYear, loadContributions]);

  const weeks = useMemo(
    () => groupIntoWeeks(data?.contributions || []),
    [data]
  );

  const monthLabels = useMemo(
    () => getMonthLabels(weeks, locale),
    [weeks, locale]
  );

  const weekdayLabels = WEEKDAYS_SHORT[locale] || WEEKDAYS_SHORT.en;

  return (
    <section className="pt-4 pb-16">
      <div className="container mx-auto">
        <div className="sku-panel p-6 xl:p-8 flex flex-col gap-6">
          {/* Header Row */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="sku-icon-badge w-12 h-12 rounded-2xl flex items-center justify-center text-accent text-2xl flex-shrink-0">
                <FaGithub />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl xl:text-2xl font-bold text-primary-text sku-emboss">
                    {t('title')}
                  </h2>
                  <a
                    href={`https://github.com/${githubUsername}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sku-pill inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-xs font-semibold text-accent hover:border-accent/60 transition-colors"
                  >
                    <span>@{githubUsername}</span>
                    <FiExternalLink className="text-[11px]" />
                  </a>
                </div>
                <p className="text-sm text-primary-text/65">{t('subtitle')}</p>
              </div>
            </div>

            {/* Total & Year Selector */}
            <div className="flex flex-wrap items-center gap-2">
              {data && !loading && (
                <div className="sku-pill px-3.5 py-1.5 rounded-full text-xs font-semibold text-primary-text mr-1">
                  <span className="text-accent font-bold">{data.total.toLocaleString()}</span>{' '}
                  {t('contributionsLabel')}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                {yearOptions.map((year) => {
                  const isActive = selectedYear === year;
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => setSelectedYear(year)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 ${
                        isActive
                          ? 'sku-btn-accent text-white'
                          : 'sku-pill text-primary-text/75 hover:text-primary-text'
                      }`}
                    >
                      {year === 'last' ? t('lastYear') : year}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="sku-divider" />

          {/* Contribution Grid */}
          {loading ? (
            <div className="h-[164px] flex items-center justify-center text-sm text-primary-text/60">
              {t('loading')}
            </div>
          ) : error ? (
            <div className="h-[164px] flex flex-col items-center justify-center gap-3 text-sm text-primary-text/70">
              <p>{error}</p>
              <button
                type="button"
                onClick={() => loadContributions(selectedYear)}
                className="sku-pill inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-accent hover:text-primary-text transition-colors"
              >
                <FiRefreshCw />
                <span>{t('retry')}</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto pb-2">
              <div className="min-w-[740px] flex flex-col gap-2">
                {/* Month labels */}
                <div className="flex items-center pl-9 relative h-5 text-[11px] text-primary-text/60 font-medium">
                  <div
                    className="grid w-full gap-[4px]"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {weeks.map((_, idx) => {
                      const found = monthLabels.find((m) => m.colIndex === idx);
                      return (
                        <span key={idx} className="overflow-visible whitespace-nowrap">
                          {found ? found.label : ''}
                        </span>
                      );
                    })}
                  </div>
                </div>

                {/* Day rows */}
                <div className="flex gap-2">
                  {/* Weekday labels */}
                  <div className="grid grid-rows-7 gap-[4px] w-7 text-[10px] text-primary-text/55 font-medium py-[1px]">
                    {weekdayLabels.map((day, idx) => (
                      <span key={idx} className="flex items-center h-[12px] leading-none">
                        {day}
                      </span>
                    ))}
                  </div>

                  {/* Cells matrix */}
                  <div
                    className="grid w-full gap-[4px]"
                    style={{ gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }}
                  >
                    {weeks.map((week, wIdx) => (
                      <div key={wIdx} className="grid grid-rows-7 gap-[4px]">
                        {week.map((day, dIdx) => {
                          if (!day) {
                            return <div key={dIdx} className="w-full aspect-square max-w-[13px] opacity-0" />;
                          }

                          const style = LEVEL_STYLES[day.level] || LEVEL_STYLES[0];
                          const isSelected = activeDay?.date === day.date;

                          return (
                            <button
                              key={day.date}
                              type="button"
                              aria-label={`${day.count} ${t('contributionsLabel')} ${t('onDate')} ${day.date}`}
                              onMouseEnter={() => setActiveDay(day)}
                              onFocus={() => setActiveDay(day)}
                              onClick={() => setActiveDay(day)}
                              className={`w-full aspect-square max-w-[13px] rounded-[3px] transition-transform duration-150 hover:scale-125 focus:outline-none ${
                                isSelected ? 'ring-2 ring-accent scale-125' : ''
                              }`}
                              style={style}
                            />
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Footer: Active Day Detail & Legend */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-primary-text/70">
            <div className="min-h-[20px]">
              {activeDay ? (
                <span>
                  <strong className="text-accent font-semibold">
                    {activeDay.count === 0
                      ? t('noContributions')
                      : `${activeDay.count} ${t('contributionsLabel')}`}
                  </strong>{' '}
                  {t('onDate')}{' '}
                  <span className="font-medium text-primary-text">
                    {formatReadableDate(activeDay.date, locale)}
                  </span>
                </span>
              ) : (
                <span className="text-primary-text/55">{t('hoverHint')}</span>
              )}
            </div>

            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <span className="text-[11px] text-primary-text/55 mr-1">{t('less')}</span>
              {[0, 1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className="w-[12px] h-[12px] rounded-[3px] inline-block"
                  style={LEVEL_STYLES[level]}
                />
              ))}
              <span className="text-[11px] text-primary-text/55 ml-1">{t('more')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GitHubCalendar;
