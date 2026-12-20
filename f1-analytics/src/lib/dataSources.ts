export const DATA_SOURCES = {
  championRecord: {
    label: "Formula 1 · youngest World Champions",
    href: "https://www.formula1.com/en/latest/article/f1s-youngest-world-champions-as-antonelli-smashes-the-record.4otUr4h4wmWd6VmIEaNjzV",
    checked: "11 Dec 2026",
  },
  championStory: {
    label: "Formula 1 · Mexico City title recap",
    href: "https://www.formula1.com/en/latest/article/mexico-city-lowdown-all-the-key-moments-as-antonelli-secures-maiden-title-and-verstappen-denies-ferrari-victory.3mPqECWFPlJsdg4jUOZUXz",
    checked: "11 Dec 2026",
  },
  driverStandings: {
    label: "Formula 1 · 2026 driver standings",
    href: "https://www.formula1.com/en/results/2026/drivers",
    checked: "11 Dec 2026",
  },
  teamStandings: {
    label: "Formula 1 · 2026 team standings",
    href: "https://www.formula1.com/en/results/2026/team",
    checked: "11 Dec 2026",
  },
  calendar: {
    label: "Formula 1 · 2026 race calendar and results",
    href: "https://www.formula1.com/en/racing/2026",
    checked: "11 Dec 2026",
  },
  fiaCalendar: {
    label: "FIA · 2026 championship calendar",
    href: "https://www.fia.com/news/fia-and-formula-1-announce-2026-calendar",
    checked: "11 Dec 2026",
  },
} as const;

export const DATA_METHOD_NOTE =
  "Official standings are sourced from Formula 1. Round-by-round curves and many product scores are illustrative models derived from season totals; they are not lap timing, telemetry, or official race-by-race points. Data Lab results use the feed you provide, and any repairs or imputations are shown in its log.";

const OFFICIAL_2026_RACE_ROWS: [string, string, string, string, string, string][] = [
  ["Australian GP", "Albert Park Circuit", "Melbourne", "Australia", "6–8 Mar", "George Russell"],
  ["Chinese GP", "Shanghai International Circuit", "Shanghai", "China", "13–15 Mar", "Kimi Antonelli"],
  ["Japanese GP", "Suzuka International Racing Course", "Suzuka", "Japan", "27–29 Mar", "Kimi Antonelli"],
  ["Miami GP", "Miami International Autodrome", "Miami", "United States", "1–3 May", "Kimi Antonelli"],
  ["Canadian GP", "Circuit Gilles-Villeneuve", "Montreal", "Canada", "22–24 May", "Kimi Antonelli"],
  ["Monaco GP", "Circuit de Monaco", "Monaco", "Monaco", "5–7 Jun", "Kimi Antonelli"],
  ["Barcelona-Catalunya GP", "Circuit de Barcelona-Catalunya", "Barcelona", "Spain", "12–14 Jun", "Lewis Hamilton"],
  ["Austrian GP", "Red Bull Ring", "Spielberg", "Austria", "26–28 Jun", "George Russell"],
  ["British GP", "Silverstone Circuit", "Silverstone", "United Kingdom", "3–5 Jul", "Charles Leclerc"],
  ["Belgian GP", "Circuit de Spa-Francorchamps", "Spa", "Belgium", "17–19 Jul", "Kimi Antonelli"],
  ["Hungarian GP", "Hungaroring", "Budapest", "Hungary", "24–26 Jul", "Lando Norris"],
  ["Dutch GP", "Circuit Zandvoort", "Zandvoort", "Netherlands", "21–23 Aug", "Lando Norris"],
  ["Italian GP", "Autodromo Nazionale Monza", "Monza", "Italy", "4–6 Sep", "Kimi Antonelli"],
  ["Spanish GP", "Madrid Street Circuit", "Madrid", "Spain", "11–13 Sep", "Kimi Antonelli"],
  ["Azerbaijan GP", "Baku City Circuit", "Baku", "Azerbaijan", "24–26 Sep", "George Russell"],
  ["Bahrain GP", "Sepang International Circuit", "Sepang", "Malaysia", "2–4 Oct", "Max Verstappen"],
  ["Singapore GP", "Marina Bay Street Circuit", "Singapore", "Singapore", "9–11 Oct", "Max Verstappen"],
  ["United States GP", "Circuit of The Americas", "Austin", "United States", "23–25 Oct", "Kimi Antonelli"],
  ["Mexico City GP", "Autódromo Hermanos Rodríguez", "Mexico City", "Mexico", "30 Oct–1 Nov", "Max Verstappen"],
  ["São Paulo GP", "Interlagos", "São Paulo", "Brazil", "6–8 Nov", "Lando Norris"],
  ["Las Vegas GP", "Las Vegas Strip Circuit", "Las Vegas", "United States", "19–21 Nov", "Max Verstappen"],
  ["Qatar GP", "Lusail International Circuit", "Lusail", "Qatar", "27–29 Nov", "Kimi Antonelli"],
  ["Abu Dhabi GP", "Yas Marina Circuit", "Abu Dhabi", "United Arab Emirates", "4–6 Dec", "Max Verstappen"],
];

const COUNTRY_FLAGS: Record<string, string> = {
  Australia: "🇦🇺", China: "🇨🇳", Japan: "🇯🇵", "United States": "🇺🇸", Canada: "🇨🇦", Monaco: "🇲🇨",
  Spain: "🇪🇸", Austria: "🇦🇹", "United Kingdom": "🇬🇧", Belgium: "🇧🇪", Hungary: "🇭🇺", Netherlands: "🇳🇱",
  Italy: "🇮🇹", Azerbaijan: "🇦🇿", Malaysia: "🇲🇾", Singapore: "🇸🇬", Mexico: "🇲🇽", Brazil: "🇧🇷",
  Qatar: "🇶🇦", "United Arab Emirates": "🇦🇪",
};
const RACE_COLORS = ["#27F4D2", "#4D9FFF", "#FF8A3B", "#FFD23F", "#FF7AC8"];

export const OFFICIAL_2026_RACES = OFFICIAL_2026_RACE_ROWS.map(([name, venue, city, country, date, winner], index) => ({
  id: `official-${index + 1}`,
  round: index + 1,
  name,
  venue,
  city,
  country,
  date,
  winner,
  flag: COUNTRY_FLAGS[country] ?? "🏁",
  color: RACE_COLORS[index % RACE_COLORS.length],
  verified: true,
  source: DATA_SOURCES.calendar,
}));
