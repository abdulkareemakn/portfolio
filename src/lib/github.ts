/** Public GitHub activity. Runs at build time and again in the browser. */
export interface ActivityItem {
  kind: "commit" | "open" | "merged" | "closed";
  title: string;
  url: string;
  repo: string;
  date: string;
}

export const KIND_LABELS: Record<ActivityItem["kind"], string> = {
  commit: "Commit",
  open: "Open pull request",
  merged: "Merged pull request",
  closed: "Closed pull request",
};

// Commits far outnumber pull requests, so each kind has its own places.
const PULLS = 2;
const COMMITS = 3;

const search = async (path: string) => {
  const response = await fetch(`https://api.github.com/search/${path}`, {
    headers: { Accept: "application/vnd.github+json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`GitHub search: ${response.status}`);
  return (await response.json()).items as any[];
};

const byNewest = (a: ActivityItem, b: ActivityItem) =>
  Date.parse(b.date) - Date.parse(a.date);

/** The newest item from each repository, so one busy repo can't fill the list. */
const newestPerRepo = (items: ActivityItem[], limit: number) =>
  items
    .sort(byNewest)
    .filter(
      (item, index) =>
        items.findIndex(({ repo }) => repo === item.repo) === index,
    )
    .slice(0, limit);

export async function fetchActivity(username: string): Promise<ActivityItem[]> {
  const query = `author:${username}+is:public`;
  const [pulls, commits] = await Promise.all([
    search(`issues?q=${query}+type:pr&sort=updated&order=desc&per_page=50`),
    search(
      `commits?q=${query}+merge:false&sort=author-date&order=desc&per_page=50`,
    ),
  ]);

  return [
    ...newestPerRepo(
      pulls.map((pull) => ({
        kind: pull.pull_request.merged_at ? "merged" : pull.state,
        title: pull.title,
        url: pull.html_url,
        repo: pull.repository_url.split("/repos/")[1],
        // When it reached the state its icon shows.
        date: pull.pull_request.merged_at ?? pull.closed_at ?? pull.created_at,
      })),
      PULLS,
    ),
    ...newestPerRepo(
      commits.map((item) => ({
        kind: "commit" as const,
        title: item.commit.message.split("\n")[0],
        url: item.html_url,
        repo: item.repository.full_name,
        date: item.commit.author.date,
      })),
      COMMITS,
    ),
  ].sort(byNewest);
}

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "Asia/Karachi",
});

export const formatDate = (date: string) => dateFormat.format(new Date(date));
const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365.25 * DAY],
  ["month", 30.44 * DAY],
  ["week", 7 * DAY],
  ["day", DAY],
  ["hour", 60 * MINUTE],
  ["minute", MINUTE],
];
const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "always" });

/** Counts whole units elapsed, so 47 hours is "1 day ago". */
export const formatAgo = (date: string, now = Date.now()) => {
  const elapsed = now - Date.parse(date);
  if (Number.isNaN(elapsed)) return "";
  const unit = UNITS.find(([, length]) => elapsed >= length);
  // Under a minute, or in the future because a clock somewhere is off.
  if (!unit) return "just now";
  return relativeFormat.format(-Math.floor(elapsed / unit[1]), unit[0]);
};

export const repoName = (repo: string) => repo.split("/")[1];
