// ============================================================
// SPEEDRISER — Enhanced Race Calendar Dataset (2026 + 2027)
// Combines OFFICIAL_2026_RACES (verified winners & dates),
// RACES_2026 narratives, F1 logistics context, and the
// provisional 24-race 2027 calendar grouped month-by-month
// (adapted from SpeedersLane).
// ============================================================
import { OFFICIAL_2026_RACES } from "@/lib/dataSources";
import { RACES_2026, type RaceSection } from "@/lib/calendar";

export interface EnhancedRace2026 {
  id: string;
  round: number;
  name: string;
  venue: string;
  city: string;
  country: string;
  flag: string;
  date: string;
  winner: string;
  color: string;
  laps: number;
  length: string;
  type: string;
  summary: string; // 2–3 line "how the race ended" highlight
  logistics: string[];
  sections: RaceSection[];
  sourceUrl: string;
}

const LOGISTICS_BY_ROUND: Record<number, string[]> = {
  1: ["Air-freight season opener — ~1,400 tonnes of equipment flown into Melbourne across 6–7 wide-body cargo flights.", "Albert Park is rebuilt inside a public park around the lake each spring with temporary garages and grandstands."],
  2: ["Direct Asia-Pacific hop from Melbourne to Shanghai — minimal time-zone shift helps pit crews manage sprint fatigue.", "Sea-freight kits pre-positioned months earlier carry garage structures, hospitality, and tyre racks."],
  3: ["Short flight from Shanghai to Suzuka; heavy equipment moves via Nagoya port before trucking inland.", "European factory spares stay on standby for fast overnight air courier ahead of Saturday qualifying."],
  4: ["Transcontinental flyaway into Miami — teams stage sea-freight crates early while power units travel by air.", "Campus-style paddock logistics keep garage trucks separated from stadium fan corridors."],
  5: ["Atlantic-side hop to Montreal; Île Notre-Dame bridges create tight curfews for overnight freight movements.", "Low-temperature Atlantic transit requires careful carbon-brake and fluid thermal storage."],
  6: ["Iconic European road-freight leg begins — motorhomes return, packing tighter than any permanent venue.", "Monaco's harbourside paddock leaves virtually zero staging room; cranes lift equipment and cars into place."],
  7: ["Short highway convoy across Southern France into Barcelona-Catalunya — one of the easiest truck turnarounds.", "Full motorhome village returns, giving engineers permanent trackside debrief offices."],
  8: ["Alpine truck run into Spielberg; high altitude (660 m+) tweaks turbo cooling and airbox setup.", "Compact paddock layout cuts garage-to-hospitality turnaround times between back-to-back sessions."],
  9: ["Quick UK base turnaround for seven factories located inside 'Motorsport Valley' within 90 minutes of Silverstone.", "Teams deliver late-week aero updates literally by van straight from wind tunnels to the pit lane."],
  10: ["Channel crossing into Belgium's Ardennes forest — wet-weather spares pack triple priority.", "Spa's hilly perimeter requires dedicated haulage planning for heavy telemetry generators."],
  11: ["Central European convoy east to Budapest — peak summer heat tests pit-crew hydration and cooling gear.", "Compact Hungaroring paddock keeps tyre-blanket power draws tight during qualifying."],
  12: ["Post-summer shutdown reset at Zandvoort — zero team motorhomes on the tight coastal dune circuit.", "Green-logistics showcase: fans arrive predominantly by rail and bicycle."],
  13: ["Fast south-bound convoy into Monza's royal park — low-drag rear wings pack specifically for this single round.", "Back-to-back European rhythm leaves less than 72 hours for chassis turnaround before Spain."],
  14: ["Brand-new Madrid street-circuit logistics debut — tight urban load-in schedules mirror Singapore and Vegas.", "Fresh tarmac prep and temporary barrier safety systems anchor the inaugural run."],
  15: ["Long-haul European border run to Baku — a notorious late-season freight sprint into Azerbaijan.", "Narrow Old City castle section forces strict crane and recovery-vehicle staging zones."],
  16: ["Relocated round into Sepang, Malaysia — high-humidity sea/air freight coordination activated under tight timelines.", "Wide permanent paddock helped absorb the late schedule move smoothly."],
  17: ["Classic night-race freight turnaround from Sepang to Marina Bay — crews stay on European sleep schedules.", "High humidity demands specialized electronics drying packs and chilled pit-wall cooling units."],
  18: ["Major intercontinental air-freight leap across the Pacific to Austin, Texas — kicking off the Americas triple-leg.", "Purpose-built COTA paddock allows full air-cargo staging directly behind pit lane."],
  19: ["Truck/air hop south to Mexico City at 2,200 m altitude — bespoke high-altitude cooling packages fly in separately.", "Air-density drop affects brake cooling fans, pit-lane compressors, and engine mapping."],
  20: ["Overnight air bridge to São Paulo — Interlagos' compact hillside paddock demands millimeter parking.", "Rain-season logistics prioritize wet-tyre transport and waterproof pit-wall canopies."],
  21: ["Massive air-freight run back north to Las Vegas — cold desert nights demand heated tyre-prep tents.", "Full Strip shutdown requires military-precision load-in and teardown every single session."],
  22: ["Transcontinental flight to Lusail, Qatar — night desert floodlight power feeds run alongside high-speed freight.", "Tyre-allocation logistics carry extra monitoring after Lusail's high-degradation surface history."],
  23: ["Final desert road/air hop to Abu Dhabi — season finale immediately followed by post-season testing.", "Full pack-up runs in roughly 8 hours after the chequered flag before 2027 freight ships back to factory bases."],
};

function buildFinishSummary(name: string, winner: string, round: number, venue: string): string {
  if (round === 1) {
    return `${winner} kicked off the 2026 era with a composed opening victory at ${venue}, mastering the green parkland track before rivals fully unlocked their new power-unit balance. The win set the early benchmark Mercedes would refuse to let go.`;
  }
  if (round === 19) {
    return `${winner} took the chequered flag in Mexico City's thin air while Kimi Antonelli sealed the 2026 World Championship with four rounds still left on the board — becoming the youngest champion in F1 history at 20 years and 68 days.`;
  }
  if (round === 23) {
    return `${winner} closed out the 2026 season under the Yas Marina twilight lights, sealing a dramatic year-end run. Behind the finale, Red Bull edged McLaren by a single point (485–484) for third in the constructors' table.`;
  }
  if (round === 16) {
    return `In the relocated Bahrain Grand Prix at Sepang, ${winner} turned tropical heat and wide overtaking lanes into a classic victory — proving the 2026 grid could adapt swiftly when the calendar shifted mid-season.`;
  }
  return `${winner} mastered ${venue} to claim Round ${round} of 23 in the 2026 championship, converting pit-window timing and stint execution into a vital 25-point haul as the battle behind Mercedes tightened across every weekend.`;
}

export const ENHANCED_2026_RACES: EnhancedRace2026[] = OFFICIAL_2026_RACES.map(official => {
  const rich = RACES_2026.find(r => r.round === official.round || r.name.toLowerCase().includes(official.name.split(" ")[0].toLowerCase()));
  return {
    id: official.id,
    round: official.round,
    name: official.name,
    venue: official.venue,
    city: official.city,
    country: official.country,
    flag: official.flag,
    date: official.date,
    winner: official.winner,
    color: official.color,
    laps: rich?.laps ?? 56,
    length: rich?.length ?? "5.3 km",
    type: rich?.type ?? "Grand Prix circuit",
    summary: buildFinishSummary(official.name, official.winner, official.round, official.venue),
    logistics: LOGISTICS_BY_ROUND[official.round] ?? [
      "Standard F1 air/sea freight rotation coordinating roughly 1,400 tonnes of equipment per flyaway leg.",
    ],
    sections: rich?.sections ?? [],
    sourceUrl: official.source.href,
  };
});

export interface UpcomingRace2027 {
  round: number;
  month: string;
  gp: string;
  venue: string;
  dates: string;
  flag: string;
  tag: "Season Opener" | "Street" | "Night" | "Returnee" | "Finale" | "Classic";
  note: string;
  logistics: string;
  color: string;
}

export const UPCOMING_2027_RACES: UpcomingRace2027[] = [
  { round: 1, month: "March", gp: "Bahrain GP", venue: "Bahrain International Circuit", dates: "12–14 Mar", flag: "🇧🇭", tag: "Season Opener", note: "Floodlit desert opener expected to kick off a packed 24-race 2027 season right after testing.", logistics: "Equipment stays on-site directly after pre-season testing.", color: "#E10600" },
  { round: 2, month: "March", gp: "Saudi Arabian GP", venue: "Jeddah Corniche Circuit", dates: "19–21 Mar", flag: "🇸🇦", tag: "Night", note: "Ultra-fast blind street sweepers along the Red Sea coast under bright floodlights.", logistics: "Back-to-back Gulf air/road hop — shortest turnaround of March.", color: "#27F4D2" },
  { round: 3, month: "April", gp: "Australian GP", venue: "Albert Park Circuit", dates: "2–4 Apr", flag: "🇦🇺", tag: "Street", note: "Fast, evolving lakeside park roads where Saturday grip ramps dramatically.", logistics: "Long-haul air freight south into Melbourne; ~1,400T kit.", color: "#4D9FFF" },
  { round: 4, month: "April", gp: "Japanese GP", venue: "Suzuka International Circuit", dates: "9–11 Apr", flag: "🇯🇵", tag: "Classic", note: "F1's only figure-eight layout — pure high-speed aero and bravery test.", logistics: "Rapid Asia-Pacific back-to-back from Melbourne to Nagoya.", color: "#FFD23F" },
  { round: 5, month: "April", gp: "Chinese GP", venue: "Shanghai International Circuit", dates: "16–18 Apr", flag: "🇨🇳", tag: "Classic", note: "Tightening Turn 1–2 'Snail' and 1.2 km back straight punish front-left tyres.", logistics: "Triple-header leg into Shanghai before a brief spring reset.", color: "#FF8A3B" },
  { round: 6, month: "April–May", gp: "Miami GP", venue: "Miami International Autodrome", dates: "30 Apr–2 May", flag: "🇺🇸", tag: "Street", note: "High-energy campus layout with rapid surface evolution across practice.", logistics: "Trans-Pacific air bridge into Florida with pre-staged sea crates.", color: "#FF7AC8" },
  { round: 7, month: "May", gp: "Canadian GP", venue: "Circuit Gilles-Villeneuve", dates: "21–23 May", flag: "🇨🇦", tag: "Street", note: "Heavy braking chicanes and the iconic Wall of Champions reward commitment.", logistics: "North American flyaway hop ahead of the European convoy.", color: "#27F4D2" },
  { round: 8, month: "June", gp: "Monaco GP", venue: "Circuit de Monaco", dates: "4–6 Jun", flag: "🇲🇨", tag: "Street", note: "Zero run-off precision where Saturday qualifying often writes Sunday's podium.", logistics: "Cranes and ultra-tight harbourside garage staging kick off Europe.", color: "#FFD23F" },
  { round: 9, month: "June", gp: "Portuguese GP", venue: "Portimão · Algarve Circuit", dates: "18–20 Jun", flag: "🇵🇹", tag: "Returnee", note: "Rollercoaster elevation drops and blind crests return to the provisional 2027 slate.", logistics: "Southern European truck convoy across Iberia.", color: "#FF8A3B" },
  { round: 10, month: "July", gp: "British GP", venue: "Silverstone Circuit", dates: "2–4 Jul", flag: "🇬🇧", tag: "Classic", note: "Maggotts-Becketts-Chapel high-speed magic in front of a massive home crowd.", logistics: "Home base logistics for seven UK-based F1 factories.", color: "#4D9FFF" },
  { round: 11, month: "July", gp: "Austrian GP", venue: "Red Bull Ring", dates: "9–11 Jul", flag: "🇦🇹", tag: "Classic", note: "Sub-70-second laps in the Styrian mountains — tiny margins, big slipstreams.", logistics: "High-altitude cooling gear follows directly after Silverstone.", color: "#E10600" },
  { round: 12, month: "July", gp: "Belgian GP", venue: "Circuit de Spa-Francorchamps", dates: "23–25 Jul", flag: "🇧🇪", tag: "Classic", note: "Eau Rouge, Raidillon, and unpredictable Ardennes rain always reshape Sundays.", logistics: "Heavy wet-weather spares pack triple priority.", color: "#27F4D2" },
  { round: 13, month: "July–Aug", gp: "Hungarian GP", venue: "Hungaroring", dates: "30 Jul–1 Aug", flag: "🇭🇺", tag: "Classic", note: "Hot, twisty 'Monaco without walls' leading straight into the summer shutdown.", logistics: "Compact paddock convoy before mandatory factory closure.", color: "#FF8A3B" },
  { round: 14, month: "September", gp: "Italian GP", venue: "Autodromo Nazionale Monza", dates: "3–5 Sep", flag: "🇮🇹", tag: "Classic", note: "The Temple of Speed — bespoke skinny rear wings and roaring tifosi passion.", logistics: "First European truck convoy out of the summer break.", color: "#E10600" },
  { round: 15, month: "September", gp: "Spanish GP · Madrid", venue: "Madrid Street Circuit", dates: "10–12 Sep", flag: "🇪🇸", tag: "Street", note: "Second year of Madrid's thrilling hybrid urban circuit with bold overtaking spots.", logistics: "Fast 72-hour turnaround down from Northern Italy.", color: "#FFD23F" },
  { round: 16, month: "September", gp: "Azerbaijan GP", venue: "Baku City Circuit", dates: "24–26 Sep", flag: "🇦🇿", tag: "Street", note: "Old City castle tightness meets a 2.2 km flat-out slipstream sprint.", logistics: "Long road/air European-edge sprint into the Caucasus.", color: "#4D9FFF" },
  { round: 17, month: "October", gp: "Turkish GP", venue: "Istanbul Park", dates: "1–3 Oct", flag: "🇹🇷", tag: "Returnee", note: "The legendary multi-apex Turn 8 tests front-left tyres and neck strength alike.", logistics: "Regional overland hop bridging Baku toward Southeast Asia.", color: "#FF7AC8" },
  { round: 18, month: "October", gp: "Singapore GP", venue: "Marina Bay Street Circuit", dates: "8–10 Oct", flag: "🇸🇬", tag: "Night", note: "Humid, physical night thriller where safety-car timing often decides the win.", logistics: "High-humidity electronics care + European sleep scheduling.", color: "#27F4D2" },
  { round: 19, month: "October", gp: "United States GP", venue: "Circuit of The Americas", dates: "22–24 Oct", flag: "🇺🇸", tag: "Classic", note: "Steep Turn 1 climb, flowing esses, and vibrant Austin race-week atmosphere.", logistics: "Huge air-freight jump launching the Americas swing.", color: "#4D9FFF" },
  { round: 20, month: "October", gp: "Mexico City GP", venue: "Autódromo Hermanos Rodríguez", dates: "29–31 Oct", flag: "🇲🇽", tag: "Classic", note: "2,200 m altitude reshapes cooling, drag, and turbo response every lap.", logistics: "Bespoke thin-air cooling crates flown south from Texas.", color: "#FF8A3B" },
  { round: 21, month: "November", gp: "São Paulo GP", venue: "Interlagos", dates: "5–7 Nov", flag: "🇧🇷", tag: "Classic", note: "Dramatic elevation, passionate grandstands, and late-year weather chaos.", logistics: "Overnight air bridge south wrapping the Americas triple.", color: "#8BFF6B" },
  { round: 22, month: "November", gp: "Las Vegas GP", venue: "Las Vegas Strip Circuit", dates: "18–20 Nov", flag: "🇺🇸", tag: "Night", note: "Freezing desert asphalt meets 350+ km/h neon straights under the Strip lights.", logistics: "Strict urban teardown scheduling and heated tyre prep tents.", color: "#B29BFF" },
  { round: 23, month: "December", gp: "Qatar GP", venue: "Lusail International Circuit", dates: "3–5 Dec", flag: "🇶🇦", tag: "Night", note: "High-speed flowing desert curves demanding ruthless tyre discipline.", logistics: "Long-haul Gulf air hop into Lusail's floodlit paddock.", color: "#E10600" },
  { round: 24, month: "December", gp: "Abu Dhabi GP", venue: "Yas Marina Circuit", dates: "10–12 Dec", flag: "🇦🇪", tag: "Finale", note: "Twilight season finale crowning the 2027 World Champions before winter tests.", logistics: "Final 8-hour teardown before equipment returns to factory bases.", color: "#FFD23F" },
];

export const UPCOMING_2027_MONTHS = Array.from(new Set(UPCOMING_2027_RACES.map(r => r.month)));

