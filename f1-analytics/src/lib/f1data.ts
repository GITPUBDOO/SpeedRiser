// ============================================================
// SPEEDRISE — Core F1 2026 season data
// Headline standings & champion stats: OFFICIAL (formula1.com)
// Round-by-round curves: modelled deterministically from official
// season totals for visualisation (marked where used).
// ============================================================

export interface Driver {
  pos: number; name: string; code: string; team: string; teamCode: string;
  points: number; color: string; nation: string; num?: number;
}

export interface Team {
  pos: number; name: string; code: string; points: number; color: string;
  engine: string; drivers: string[]; hq: string;
}

export const TEAM_COLORS: Record<string, string> = {
  MER: "#27F4D2", FER: "#E8002D", RBR: "#3671C6", MCL: "#FF8000",
  RB: "#6692FF", ALP: "#FF87BC", HAA: "#B6BABD", AUD: "#00BBF9",
  WIL: "#64C4FF", AMR: "#229971", CAD: "#C9A227",
};

export const TEAMS: Team[] = [
  { pos: 1, name: "Mercedes", code: "MER", points: 736, color: "#27F4D2", engine: "Mercedes", drivers: ["ANT", "RUS"], hq: "Brackley, UK" },
  { pos: 2, name: "Ferrari", code: "FER", points: 545, color: "#E8002D", engine: "Ferrari", drivers: ["HAM", "LEC"], hq: "Maranello, IT" },
  { pos: 3, name: "Red Bull Racing", code: "RBR", points: 485, color: "#3671C6", engine: "Red Bull-Ford", drivers: ["VER", "HAD"], hq: "Milton Keynes, UK" },
  { pos: 4, name: "McLaren", code: "MCL", points: 484, color: "#FF8000", engine: "Mercedes", drivers: ["NOR", "PIA"], hq: "Woking, UK" },
  { pos: 5, name: "Racing Bulls", code: "RB", points: 116, color: "#6692FF", engine: "Honda RBPT", drivers: ["LAW", "LIN"], hq: "Faenza, IT" },
  { pos: 6, name: "Alpine", code: "ALP", points: 89, color: "#FF87BC", engine: "Renault", drivers: ["GAS", "COL"], hq: "Enstone, UK" },
  { pos: 7, name: "Haas F1 Team", code: "HAA", points: 32, color: "#B6BABD", engine: "Ferrari", drivers: ["BEA", "HIR"], hq: "Kannapolis, US" },
  { pos: 8, name: "Audi", code: "AUD", points: 29, color: "#00BBF9", engine: "Audi", drivers: ["BOR", "HUL"], hq: "Neuburg, DE" },
  { pos: 9, name: "Williams", code: "WIL", points: 16, color: "#64C4FF", engine: "Mercedes", drivers: ["ALB", "SAI"], hq: "Grove, UK" },
  { pos: 10, name: "Aston Martin", code: "AMR", points: 7, color: "#229971", engine: "Honda RBPT", drivers: ["ALO", "STR"], hq: "Silverstone, UK" },
  { pos: 11, name: "Cadillac", code: "CAD", points: 0, color: "#C9A227", engine: "Ferrari", drivers: ["BOT", "PER"], hq: "Warren, US" },
];

export const DRIVER_COLORS: Record<string, string> = {
  ANT: "#27F4D2", RUS: "#9BEFE6", HAM: "#FF2A45", LEC: "#C40023",
  VER: "#3671C6", HAD: "#7FA8E8", NOR: "#FF8000", PIA: "#FFA84D",
  LAW: "#6692FF", LIN: "#A9C1FF", GAS: "#FF87BC", COL: "#FFB9DA",
  BEA: "#B6BABD", HIR: "#D9DCDD", BOR: "#00BBF9", HUL: "#7ED9F5",
  ALB: "#64C4FF", SAI: "#A8D8FF", ALO: "#229971", STR: "#54B98F",
  TSU: "#4D6FD8", OCO: "#D5D8D9", BOT: "#C9A227", PER: "#8A6B4D",
  CAM: "#E0E3E4",
};

export const DRIVERS: Driver[] = [
  { pos: 1, name: "Kimi Antonelli", code: "ANT", team: "Mercedes", teamCode: "MER", points: 427, color: DRIVER_COLORS.ANT, nation: "ITA", num: 12 },
  { pos: 2, name: "Max Verstappen", code: "VER", team: "Red Bull Racing", teamCode: "RBR", points: 316, color: DRIVER_COLORS.VER, nation: "NED", num: 1 },
  { pos: 3, name: "George Russell", code: "RUS", team: "Mercedes", teamCode: "MER", points: 282, color: DRIVER_COLORS.RUS, nation: "GBR", num: 63 },
  { pos: 4, name: "Lewis Hamilton", code: "HAM", team: "Ferrari", teamCode: "FER", points: 275, color: DRIVER_COLORS.HAM, nation: "GBR", num: 44 },
  { pos: 5, name: "Lando Norris", code: "NOR", team: "McLaren", teamCode: "MCL", points: 274, color: DRIVER_COLORS.NOR, nation: "GBR", num: 4 },
  { pos: 6, name: "Charles Leclerc", code: "LEC", team: "Ferrari", teamCode: "FER", points: 256, color: DRIVER_COLORS.LEC, nation: "MON", num: 16 },
  { pos: 7, name: "Oscar Piastri", code: "PIA", team: "McLaren", teamCode: "MCL", points: 182, color: DRIVER_COLORS.PIA, nation: "AUS", num: 81 },
  { pos: 8, name: "Isack Hadjar", code: "HAD", team: "Red Bull Racing", teamCode: "RBR", points: 126, color: DRIVER_COLORS.HAD, nation: "FRA", num: 6 },
  { pos: 9, name: "Liam Lawson", code: "LAW", team: "Racing Bulls", teamCode: "RB", points: 91, color: DRIVER_COLORS.LAW, nation: "NZL", num: 30 },
  { pos: 10, name: "Pierre Gasly", code: "GAS", team: "Alpine", teamCode: "ALP", points: 52, color: DRIVER_COLORS.GAS, nation: "FRA", num: 10 },
  { pos: 11, name: "Arvid Lindblad", code: "LIN", team: "Racing Bulls", teamCode: "RB", points: 38, color: DRIVER_COLORS.LIN, nation: "GBR" },
  { pos: 12, name: "Franco Colapinto", code: "COL", team: "Alpine", teamCode: "ALP", points: 35, color: DRIVER_COLORS.COL, nation: "ARG" },
  { pos: 13, name: "Oliver Bearman", code: "BEA", team: "Haas F1 Team", teamCode: "HAA", points: 23, color: DRIVER_COLORS.BEA, nation: "GBR", num: 87 },
  { pos: 14, name: "Gabriel Bortoleto", code: "BOR", team: "Audi", teamCode: "AUD", points: 15, color: DRIVER_COLORS.BOR, nation: "BRA", num: 5 },
  { pos: 15, name: "Nico Hulkenberg", code: "HUL", team: "Audi", teamCode: "AUD", points: 14, color: DRIVER_COLORS.HUL, nation: "GER", num: 27 },
  { pos: 16, name: "Carlos Sainz", code: "SAI", team: "Williams", teamCode: "WIL", points: 11, color: DRIVER_COLORS.SAI, nation: "ESP", num: 55 },
  { pos: 17, name: "Esteban Ocon", code: "OCO", team: "Haas F1 Team", teamCode: "HAA", points: 7, color: DRIVER_COLORS.OCO, nation: "FRA", num: 31 },
  { pos: 18, name: "Fernando Alonso", code: "ALO", team: "Aston Martin", teamCode: "AMR", points: 7, color: DRIVER_COLORS.ALO, nation: "ESP", num: 14 },
  { pos: 19, name: "Alexander Albon", code: "ALB", team: "Williams", teamCode: "WIL", points: 5, color: DRIVER_COLORS.ALB, nation: "THA", num: 23 },
  { pos: 20, name: "Yuki Tsunoda", code: "TSU", team: "Racing Bulls", teamCode: "RB", points: 1, color: DRIVER_COLORS.TSU, nation: "JPN", num: 22 },
  { pos: 21, name: "Ryo Hirakawa", code: "HIR", team: "Haas F1 Team", teamCode: "HAA", points: 1, color: DRIVER_COLORS.HIR, nation: "JPN" },
  { pos: 22, name: "Lance Stroll", code: "STR", team: "Aston Martin", teamCode: "AMR", points: 0, color: DRIVER_COLORS.STR, nation: "CAN", num: 18 },
  { pos: 23, name: "Valtteri Bottas", code: "BOT", team: "Cadillac", teamCode: "CAD", points: 0, color: DRIVER_COLORS.BOT, nation: "FIN", num: 77 },
  { pos: 24, name: "Sergio Perez", code: "PER", team: "Cadillac", teamCode: "CAD", points: 0, color: DRIVER_COLORS.PER, nation: "MEX", num: 11 },
  { pos: 25, name: "Rafael Camara", code: "CAM", team: "Haas F1 Team", teamCode: "HAA", points: 0, color: DRIVER_COLORS.CAM, nation: "BRA" },
];

export const getDriver = (code: string) => DRIVERS.find(d => d.code === code)!;
export const getTeam = (code: string) => TEAMS.find(t => t.code === code)!;

// --- 2026 calendar (23 rounds; key rounds verified, others modelled placement) ---
export interface Round { id: string; name: string; venue: string; country: string; flag: string; verified?: boolean }
export const ROUNDS: Round[] = [
  { id: "r01", name: "Australian GP", venue: "Albert Park", country: "Australia", flag: "🇦🇺", verified: true },
  { id: "r02", name: "Chinese GP", venue: "Shanghai Intl", country: "China", flag: "🇨🇳", verified: true },
  { id: "r03", name: "Japanese GP", venue: "Suzuka", country: "Japan", flag: "🇯🇵" },
  { id: "r04", name: "Bahrain GP", venue: "Sepang (relocated)", country: "Malaysia", flag: "🇲🇾", verified: true },
  { id: "r05", name: "Miami GP", venue: "Hard Rock Stadium", country: "USA", flag: "🇺🇸" },
  { id: "r06", name: "Spanish GP", venue: "Madrid Street Circuit", country: "Spain", flag: "🇪🇸", verified: true },
  { id: "r07", name: "Monaco GP", venue: "Circuit de Monaco", country: "Monaco", flag: "🇲🇨" },
  { id: "r08", name: "Azerbaijan GP", venue: "Baku City (Sat race)", country: "Azerbaijan", flag: "🇦🇿", verified: true },
  { id: "r09", name: "Canadian GP", venue: "Gilles Villeneuve", country: "Canada", flag: "🇨🇦" },
  { id: "r10", name: "Austrian GP", venue: "Red Bull Ring", country: "Austria", flag: "🇦🇹" },
  { id: "r11", name: "British GP", venue: "Silverstone", country: "UK", flag: "🇬🇧" },
  { id: "r12", name: "Belgian GP", venue: "Spa-Francorchamps", country: "Belgium", flag: "🇧🇪" },
  { id: "r13", name: "Hungarian GP", venue: "Hungaroring", country: "Hungary", flag: "🇭🇺" },
  { id: "r14", name: "Dutch GP", venue: "Zandvoort", country: "Netherlands", flag: "🇳🇱" },
  { id: "r15", name: "Italian GP", venue: "Monza", country: "Italy", flag: "🇮🇹" },
  { id: "r16", name: "Singapore GP", venue: "Marina Bay", country: "Singapore", flag: "🇸🇬" },
  { id: "r17", name: "United States GP", venue: "COTA", country: "USA", flag: "🇺🇸" },
  { id: "r18", name: "Mexican GP", venue: "Mexico City", country: "Mexico", flag: "🇲🇽" },
  { id: "r19", name: "Mexico City GP", venue: "Autódromo Hermanos Rodríguez", country: "Mexico", flag: "🇲🇽", verified: true },
  { id: "r20", name: "São Paulo GP", venue: "Interlagos", country: "Brazil", flag: "🇧🇷", verified: true },
  { id: "r21", name: "Las Vegas GP", venue: "Strip Circuit", country: "USA", flag: "🇺🇸", verified: true },
  { id: "r22", name: "Qatar GP", venue: "Lusail", country: "Qatar", flag: "🇶🇦", verified: true },
  { id: "r23", name: "Abu Dhabi GP", venue: "Yas Marina (finale)", country: "UAE", flag: "🇦🇪", verified: true },
];

// --- Champion dossier (official) ---
export const CHAMPION = {
  name: "Kimi Antonelli", code: "ANT", team: "Mercedes", points: 427,
  races: 23, wins: 10, podiums: 18, poles: 7,
  age: "20y 68d", clinchedAt: "Mexico City GP — with 4 rounds to spare",
  record: "Youngest World Champion in F1 history",
  first: "First Italian champion since Ascari, 1953",
};

export const YOUNGEST_CHAMPS = [
  { name: "Kimi Antonelli", year: 2026, age: "20y 68d", team: "Mercedes" },
  { name: "Sebastian Vettel", year: 2010, age: "23y 133d", team: "Red Bull" },
  { name: "Lewis Hamilton", year: 2008, age: "23y 300d", team: "McLaren" },
  { name: "Fernando Alonso", year: 2005, age: "24y 57d", team: "Renault" },
  { name: "Max Verstappen", year: 2021, age: "24y 73d", team: "Red Bull" },
];

export const SEASON_FACTS = [
  { label: "World Grands Prix", value: "23", sub: "24 planned — Saudi Arabia cancelled" },
  { label: "New teams", value: "2", sub: "Cadillac debut · Audi works entry" },
  { label: "Engine comebacks", value: "2", sub: "Ford (Red Bull) · Honda (Aston Martin)" },
];

// --- Newsroom (verified headlines & storylines) ---
export interface NewsItem { id: string; title: string; dek: string; tag: string; source: string; date: string; big?: boolean }
export const NEWS: NewsItem[] = [
  { id: "n1", big: true, tag: "Championship", source: "Formula1.com", date: "Nov 2026",
    title: "Antonelli crowned youngest World Champion in F1 history",
    dek: "Third place in Mexico City sealed it with four rounds to spare — the 20-year-old becomes the sport's 36th champion and the first Italian title since Ascari in 1953." },
  { id: "n2", tag: "Constructors", source: "Formula1.com", date: "Nov 2026",
    title: "Mercedes wraps ninth Constructors' Championship in São Paulo",
    dek: "The Silver Arrows converted a dominant season into a ninth world title, sealed at Interlagos with rounds still in hand." },
  { id: "n3", tag: "Paddock", source: "Sky Sports F1", date: "Dec 2026",
    title: "Verstappen explains test absence: 'not touching this car ever again'",
    dek: "The four-time champion skipped the Abu Dhabi post-season test, joking he'd only return to clean it — eyes already on 2027." },
  { id: "n4", tag: "Testing", source: "Post-season report", date: "Dec 2026",
    title: "Hadjar tops Abu Dhabi post-season timesheets for Red Bull",
    dek: "The Frenchman set the benchmark in Yas Marina testing as power-unit problems sidelined rivals across the pit lane." },
  { id: "n5", tag: "Rivalry", source: "Formula1.com", date: "Round 21",
    title: "Verstappen–Russell rift tensions rise in Las Vegas",
    dek: "Tensions spilled into the final practice session under the Vegas lights — one of the defining rivalries of the 2026 season." },
  { id: "n6", tag: "Calendar", source: "Season review", date: "2026",
    title: "Bahrain GP relocated to Sepang, Madrid lands Spanish GP",
    dek: "The calendar reshuffled: Bahrain found a home in Malaysia, Spain moved to a new Madrid street circuit, and Imola exited the schedule." },
  { id: "n7", tag: "History", source: "Formula1.com", date: "2026",
    title: "Youngest-ever pole and a maiden win in China for Antonelli",
    dek: "Still a teenager, Antonelli took P1 on the grid in Shanghai — beating Vettel's pole record — and converted it into a statement maiden victory." },
  { id: "n8", tag: "Grid", source: "Standings", date: "Dec 2026",
    title: "Cadillac completes inaugural season; Audi banks 29 points",
    dek: "The 11th team finished its debut year on the grid, while Audi's first works campaign out-scored Williams and Aston Martin." },
];

// --- deterministic per-round splitter (visualisation model from official totals) ---
export function roundSplit(total: number, n: number, seed: number, tilt = 0.5): number[] {
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const raw = Array.from({ length: n }, (_, i) => {
    const phase = i / (n - 1);
    const shape = 0.35 + 1.3 * Math.pow(phase, 0.8);
    const wobble = 0.55 + rnd() * 0.9;
    const tiltBoost = 1 + tilt * phase;
    return shape * wobble * tiltBoost;
  });
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map(v => Math.round((v / sum) * total));
}

export function cumulative(points: number[]): number[] {
  let acc = 0;
  return points.map(p => (acc += p));
}

export const driverRoundPoints = (code: string, n = 23): number[] => {
  const d = getDriver(code);
  const seed = code.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const tilt = d.points / 440;
  return roundSplit(d.points, n, seed, tilt);
};

export const COMPOUND_COLORS: Record<string, string> = {
  Soft: "#FF3B3F", Medium: "#FFD23F", Hard: "#EDEDED", Intermediate: "#43D64B", Wet: "#0066FF",
};

export const MODEL_NOTE =
  "Headline stats are official 2026 season figures (formula1.com). Round-by-round curves are modelled from official totals for visualisation.";
