import type { ImageMetadata } from "astro";
import cursusPreview from "../assets/projects/cursus.png";

/**
 * Hover cards for links. Any link on the site whose href matches gets its card.
 * A link belongs here only when the card can say more than the link does.
 */
export interface Preview {
  href: string;
  title: string;
  text?: string;
  avatar?: string;
  image?: ImageMetadata;
  stats?: { label: string; value: string }[];
  /** Share of wins, draws and losses. */
  record?: { win: number; draw: number; loss: number };
  /** Monospace lines, e.g. package names or a key fingerprint. */
  code?: string[];
}

const json = async (url: string) => {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    return response.ok ? await response.json() : undefined;
  } catch {
    // Offline or rate limited: the card renders without its live part.
    return undefined;
  }
};

async function build(): Promise<Preview[]> {
  const [github, lichess, aur] = await Promise.all([
    json("https://api.github.com/users/abdulkareemakn"),
    json("https://lichess.org/api/user/Abdul_Kareem1"),
    json("https://aur.archlinux.org/rpc/v5/search/tmtaxman?by=maintainer"),
  ]);

  const previews: Preview[] = [
    {
      href: "https://getcursus.cc",
      title: "Cursus",
      text: "Timetable sync, attendance, and grade tracking in one place.",
      image: cursusPreview,
    },
    {
      href: "https://www.linkedin.com/in/abdul-kareem-nasir/",
      title: "Abdul Kareem",
      text: "BS in Software Engineering at COMSATS University Islamabad, Lahore. Class of 2028.",
    },
    {
      href: "mailto:abdulkareemakn@proton.me",
      title: "abdulkareemakn@proton.me",
      text: "Encrypted mail welcome. The key is at abdulkareem.me/pgp.asc:",
      code: ["36D4 7302 992E B464 A582", "7601 A942 864C C3B0 172F"],
    },
  ];

  if (github) {
    previews.push({
      href: "https://github.com/abdulkareemakn",
      title: github.login,
      text: github.bio ?? undefined,
      avatar: `${github.avatar_url}&s=96`,
      stats: [
        { label: "public repos", value: String(github.public_repos) },
        { label: "joined", value: github.created_at.slice(0, 4) },
      ],
    });
  }

  if (lichess) {
    const { win, draw, loss } = lichess.count;
    previews.push({
      href: "https://lichess.org/@/Abdul_Kareem1",
      title: lichess.username,
      stats: (["blitz", "rapid", "puzzle"] as const)
        .filter((mode) => lichess.perfs[mode]?.games > 0)
        .map((mode) => ({
          label: mode,
          value: String(lichess.perfs[mode].rating),
        })),
      record: { win, draw, loss },
    });
  }

  if (aur?.results?.length) {
    previews.push({
      href: "https://aur.archlinux.org/account/tmtaxman",
      title: `${aur.resultcount} packages maintained`,
      code: aur.results.map(
        (pkg: { Name: string; Version: string }) =>
          `${pkg.Name} ${pkg.Version}`,
      ),
    });
  }

  return previews;
}

let cached: Promise<Preview[]> | undefined;
/** Shared by every page, so a build asks each service once. */
export const getPreviews = () => (cached ??= build());
