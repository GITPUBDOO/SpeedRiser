// ============================================================
// SPEEDRISER — Paddock Pulse (Curated Social Index)
// Adapted from SpeedersLane's copyright-safe architecture:
// Stores verified HTTPS profile/post links + metadata paired
// with original SPEEDRISER editorial context notes.
// ============================================================

export type SocialPlatform = "X" | "Instagram" | "Threads" | "Facebook";
export type SocialAccountType = "official" | "team" | "driver" | "circuit";

export interface PaddockPost {
  id: string;
  postUrl: string;
  platform: SocialPlatform;
  accountName: string;
  handle: string;
  accountType: SocialAccountType;
  topic: string;
  contextNote: string;
  relatedHref: string;
  relatedLabel: string;
  featuredOnHome?: boolean;
}

export const PLATFORM_COLORS: Record<SocialPlatform, string> = {
  X: "#FFFFFF",
  Instagram: "#FF8A3B",
  Threads: "#4D9FFF",
  Facebook: "#27F4D2",
};

export const ACCOUNT_LABELS: Record<SocialAccountType, string> = {
  official: "Official Channel",
  team: "Team Feed",
  driver: "Driver Feed",
  circuit: "Circuit Promoter",
};

export const PADDOCK_POSTS: PaddockPost[] = [
  {
    id: "pp-fia-ig",
    postUrl: "https://www.instagram.com/fia.official/",
    platform: "Instagram",
    accountName: "FIA Official",
    handle: "@fia.official",
    accountType: "official",
    topic: "Stewards & Finale",
    contextNote: "Official FIA weekend governance dispatches and Abu Dhabi finale notices heading into the 2027 regulation cycle.",
    relatedHref: "/race-center",
    relatedLabel: "Open Race Center",
    featuredOnHome: true,
  },
  {
    id: "pp-f1-x",
    postUrl: "https://x.com/F1",
    platform: "X",
    accountName: "Formula 1",
    handle: "@F1",
    accountType: "official",
    topic: "Championship",
    contextNote: "Post-season reaction, Yas Marina highlights, and official confirmation notices as the 2027 calendar approaches.",
    relatedHref: "/newsroom",
    relatedLabel: "Open Newsroom",
    featuredOnHome: true,
  },
  {
    id: "pp-f1-threads",
    postUrl: "https://www.threads.net/@f1",
    platform: "Threads",
    accountName: "Formula 1",
    handle: "@f1",
    accountType: "official",
    topic: "Paddock Frames",
    contextNote: "Twilight paddock arrival frames, garage glimpses, and track-temperature storylines curated from Threads.",
    relatedHref: "/race-calendar",
    relatedLabel: "Open Race Calendar",
    featuredOnHome: true,
  },
  {
    id: "pp-f1-fb",
    postUrl: "https://www.facebook.com/Formula1",
    platform: "Facebook",
    accountName: "Formula 1",
    handle: "Formula1",
    accountType: "official",
    topic: "Session Schedules",
    contextNote: "Grand Prix session timetables, weekend broadcast notices, and fan community polls from Formula 1.",
    relatedHref: "/risers-desk/top-20-2026",
    relatedLabel: "Riser's Desk Top 20",
    featuredOnHome: true,
  },
  {
    id: "pp-mer-ig",
    postUrl: "https://www.instagram.com/mercedesamgf1/",
    platform: "Instagram",
    accountName: "Mercedes-AMG PETRONAS",
    handle: "@mercedesamgf1",
    accountType: "team",
    topic: "Constructors' Champs",
    contextNote: "Inside Brackley's 736-point constructors' celebration and Antonelli's historic World Champion debrief.",
    relatedHref: "/drivers-lounge",
    relatedLabel: "Open Driver's Lounge",
  },
  {
    id: "pp-fer-threads",
    postUrl: "https://www.threads.net/@scuderiaferrari",
    platform: "Threads",
    accountName: "Scuderia Ferrari HP",
    handle: "@scuderiaferrari",
    accountType: "team",
    topic: "Engineering & Maranello",
    contextNote: "Post-season engineering reflection from Maranello after sealing P2 in the 2026 constructors' table (545 pts).",
    relatedHref: "/cars-garage",
    relatedLabel: "Open Car's Garage",
  },
  {
    id: "pp-rbr-x",
    postUrl: "https://x.com/redbullracing",
    platform: "X",
    accountName: "Oracle Red Bull Racing",
    handle: "@redbullracing",
    accountType: "team",
    topic: "Abu Dhabi Win",
    contextNote: "Verstappen's Yas Marina finale win and how Red Bull edged McLaren by a single constructors' point (485–484).",
    relatedHref: "/season-pulse",
    relatedLabel: "Open Season Pulse",
  },
  {
    id: "pp-mcl-fb",
    postUrl: "https://www.facebook.com/McLaren.Racing",
    platform: "Facebook",
    accountName: "McLaren Racing",
    handle: "McLaren Racing",
    accountType: "team",
    topic: "Papaya Pit Wall",
    contextNote: "McLaren's winter recap, Norris and Piastri highlights, and early preparation for the 24-race 2027 fight.",
    relatedHref: "/paddock-corner",
    relatedLabel: "Open Paddock Corner",
  },
  {
    id: "pp-adgp-ig",
    postUrl: "https://www.instagram.com/abudhabigp/",
    platform: "Instagram",
    accountName: "Abu Dhabi GP",
    handle: "@abudhabigp",
    accountType: "circuit",
    topic: "Circuit Promoter",
    contextNote: "Yas Marina twilight lighting, post-season test energy, and venue snapshots closing the 2026 season.",
    relatedHref: "/race-calendar",
    relatedLabel: "Open Race Dossier",
  },
  {
    id: "pp-ver-x",
    postUrl: "https://x.com/Max33Verstappen",
    platform: "X",
    accountName: "Max Verstappen",
    handle: "@Max33Verstappen",
    accountType: "driver",
    topic: "Driver Dispatch",
    contextNote: "Driver reflections following his P2 championship finish (341 pts) and strong late-season five-win charge.",
    relatedHref: "/analytics/driver-dna",
    relatedLabel: "Driver DNA Print",
  },
];

export interface FanPollOption {
  id: string;
  label: string;
  color: string;
  baseVotes: number;
}

export const FAN_POLL = {
  question: "Who opens the 2027 season as the team to beat?",
  options: [
    { id: "mer", label: "Mercedes (736 pts)", color: "#27F4D2", baseVotes: 42 },
    { id: "fer", label: "Ferrari (545 pts)", color: "#E10600", baseVotes: 23 },
    { id: "rbr", label: "Red Bull-Ford (485 pts)", color: "#4D9FFF", baseVotes: 21 },
    { id: "mcl", label: "McLaren (484 pts)", color: "#FF8A3B", baseVotes: 14 },
  ] as FanPollOption[],
};

