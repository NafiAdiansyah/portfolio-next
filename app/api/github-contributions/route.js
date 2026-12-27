import { NextResponse } from 'next/server';

const DEFAULT_USERNAME = 'NafiAdiansyah';

const LEVEL_MAP = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

async function fetchViaGraphQL(username, year, token) {
  let from;
  let to;

  if (year !== 'last' && /^\d{4}$/.test(year)) {
    from = `${year}-01-01T00:00:00Z`;
    to = `${year}-12-31T23:59:59Z`;
  } else {
    const now = new Date();
    const past = new Date(now);
    past.setFullYear(now.getFullYear() - 1);
    from = past.toISOString();
    to = now.toISOString();
  }

  const query = `
    query($login: String!, $from: DateTime!, $to: DateTime!) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                contributionCount
                date
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { login: username, from, to },
    }),
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`GitHub GraphQL error: ${response.status}`);
  }

  const json = await response.json();
  const calendar = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!calendar) {
    throw new Error('GitHub user contributions not found');
  }

  const contributions = calendar.weeks.flatMap((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVEL_MAP[day.contributionLevel] ?? 0,
    }))
  );

  return {
    username,
    year,
    total: calendar.totalContributions,
    contributions,
  };
}

async function fetchViaPublicApi(username, year) {
  const queryYear = year === 'last' || /^\d{4}$/.test(year) ? year : 'last';
  const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}?y=${queryYear}`;

  const response = await fetch(url, {
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`GitHub public contributions API error: ${response.status}`);
  }

  const data = await response.json();
  const totalKey = queryYear === 'last' ? 'lastYear' : queryYear;
  const total = data?.total?.[totalKey] ?? 0;

  return {
    username,
    year: queryYear,
    total,
    contributions: Array.isArray(data?.contributions) ? data.contributions : [],
  };
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawUsername = searchParams.get('username') || DEFAULT_USERNAME;
  const rawYear = searchParams.get('year') || 'last';

  if (!/^[a-zA-Z0-9-]+$/.test(rawUsername)) {
    return NextResponse.json({ error: 'Invalid GitHub username' }, { status: 400 });
  }

  if (rawYear !== 'last' && !/^\d{4}$/.test(rawYear)) {
    return NextResponse.json({ error: 'Invalid year parameter' }, { status: 400 });
  }

  try {
    const token = process.env.GITHUB_TOKEN;
    const payload = token
      ? await fetchViaGraphQL(rawUsername, rawYear, token)
      : await fetchViaPublicApi(rawUsername, rawYear);

    return NextResponse.json(payload, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    // Fallback to public API if GraphQL token failed or expired
    if (process.env.GITHUB_TOKEN) {
      try {
        const fallback = await fetchViaPublicApi(rawUsername, rawYear);
        return NextResponse.json(fallback, {
          headers: {
            'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
          },
        });
      } catch {
        // Fall through to 502 error
      }
    }

    return NextResponse.json(
      { error: error.message || 'Failed to load GitHub contributions' },
      { status: 502 }
    );
  }
}
