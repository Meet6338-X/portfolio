import contributionsFallback from "@/data/contributions.json";
import type { ContributionDay, ContributionsSummary } from "@/data/portfolio";

const GITHUB_USERNAME = "Meet6338-X";

export function parseGitHubContributionsHtml(
  html: string
): ContributionsSummary | null {
  const header = html.match(
    /([0-9,]+)\s+contributions\s+in\s+the\s+last\s+year/i
  );

  const tipMap = new Map<string, number>();
  for (const m of html.matchAll(
    /<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g
  )) {
    const id = m[1];
    const text = m[2].trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tipMap.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  const days: ContributionDay[] = [];
  for (const m of html.matchAll(
    /<td\b([^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*)>/g
  )) {
    const attrs = m[1];
    const date = m[2];
    const levelMatch = attrs.match(/data-level="(\d)"/);
    const idMatch = attrs.match(/id="([^"]+)"/);
    const level = levelMatch ? Number(levelMatch[1]) : 0;
    const count = idMatch ? (tipMap.get(idMatch[1]) ?? 0) : 0;
    days.push({ date, level, count });
  }

  if (days.length < 300) return null;

  days.sort((a, b) => a.date.localeCompare(b.date));

  let activeDays = 0;
  let currentStreak = 0;
  let longestStreak = 0;
  let sumCount = 0;

  for (const d of days) {
    sumCount += d.count;
    if (d.count > 0 || d.level > 0) {
      activeDays++;
      currentStreak++;
      if (currentStreak > longestStreak) longestStreak = currentStreak;
    } else {
      currentStreak = 0;
    }
  }

  return {
    totalContributions: header
      ? Number(header[1].replace(/,/g, ""))
      : sumCount,
    activeDays,
    longestStreak,
    firstDate: days[0].date,
    lastDate: days[days.length - 1].date,
    days,
  };
}

export async function getGitHubContributions(
  username = GITHUB_USERNAME
): Promise<ContributionsSummary> {
  const fallback = contributionsFallback as ContributionsSummary;

  try {
    const res = await fetch(
      `https://github.com/users/${username}/contributions`,
      {
        headers: {
          "User-Agent": "meet-shah-portfolio",
          Accept: "text/html",
        },
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(4000),
      }
    );

    if (!res.ok) return fallback;
    const html = await res.text();
    return parseGitHubContributionsHtml(html) ?? fallback;
  } catch {
    return fallback;
  }
}
