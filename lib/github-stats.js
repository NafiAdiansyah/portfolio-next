async function fetchGraphQlRepoHistoryPage(owner, name, userId, afterCursor, token) {
  const query = `
    query($owner: String!, $name: String!, $userId: ID!, $after: String) {
      repository(owner: $owner, name: $name) {
        defaultBranchRef {
          target {
            ... on Commit {
              history(first: 100, author: { id: $userId }, after: $after) {
                pageInfo {
                  hasNextPage
                  endCursor
                }
                nodes {
                  additions
                  deletions
                }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query,
      variables: { owner, name, userId, after: afterCursor },
    }),
    next: { revalidate: 86400 },
  });

  if (!res.ok) return null;
  const json = await res.json();
  return json?.data?.repository?.defaultBranchRef?.target?.history || null;
}

async function fetchGraphQlCodeChanges(username, token) {
  const idQuery = `
    query($login: String!) {
      user(login: $login) {
        id
      }
    }
  `;

  const idRes = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query: idQuery, variables: { login: username } }),
    next: { revalidate: 86400 },
  });

  if (!idRes.ok) {
    throw new Error(`GitHub GraphQL user query failed: ${idRes.status}`);
  }

  const idJson = await idRes.json();
  const userId = idJson?.data?.user?.id;
  if (!userId) {
    throw new Error('GitHub user id not found');
  }

  const reposQuery = `
    query($login: String!, $userId: ID!) {
      user(login: $login) {
        repositories(
          first: 100,
          ownerAffiliations: [OWNER, COLLABORATOR, ORGANIZATION_MEMBER],
          isFork: false
        ) {
          nodes {
            name
            owner { login }
            defaultBranchRef {
              target {
                ... on Commit {
                  history(first: 100, author: { id: $userId }) {
                    pageInfo {
                      hasNextPage
                      endCursor
                    }
                    nodes {
                      additions
                      deletions
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  `;

  const reposRes = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      query: reposQuery,
      variables: { login: username, userId },
    }),
    next: { revalidate: 86400 },
  });

  if (!reposRes.ok) {
    throw new Error(`GitHub GraphQL repositories query failed: ${reposRes.status}`);
  }

  const reposJson = await reposRes.json();
  const repos = reposJson?.data?.user?.repositories?.nodes || [];

  let totalCodeChanges = 0;

  for (const repo of repos) {
    let history = repo?.defaultBranchRef?.target?.history;
    let page = 0;

    while (history) {
      for (const commit of history.nodes || []) {
        totalCodeChanges += (commit?.additions || 0) + (commit?.deletions || 0);
      }

      if (!history.pageInfo?.hasNextPage || !history.pageInfo?.endCursor || page >= 4) {
        break;
      }

      page++;
      history = await fetchGraphQlRepoHistoryPage(
        repo.owner?.login || username,
        repo.name,
        userId,
        history.pageInfo.endCursor,
        token
      );
    }
  }

  return totalCodeChanges;
}

async function fetchPublicLifetimeContributions(username) {
  const url = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(username)}`;
  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) {
    throw new Error(`GitHub public contributions failed: ${res.status}`);
  }
  const data = await res.json();
  const yearlyTotals = data?.total || {};
  return Object.values(yearlyTotals).reduce((sum, val) => sum + (Number(val) || 0), 0);
}

export async function getGithubLifetimeCommits(username = 'NafiAdiansyah') {
  if (!username || !/^[a-zA-Z0-9-]+$/.test(username)) {
    return 0;
  }

  const token = process.env.GITHUB_TOKEN;
  if (token) {
    try {
      return await fetchGraphQlCodeChanges(username, token);
    } catch {
      // Fallback to public API below
    }
  }

  try {
    return await fetchPublicLifetimeContributions(username);
  } catch {
    return 0;
  }
}
