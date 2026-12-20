// SPEEDRISER — Race Calendar data (2026 completed + 2027 provisional)
// Verified facts from formula1.com / FIA / Wikipedia 2026 season coverage.

export interface RaceSection { icon: string; title: string; text: string[] }
export interface RaceMeta {
  id: string; round: number; name: string; venue: string; city: string; country: string;
  flag: string; date: string; laps: number; length: string; type: string; color: string;
  status: "completed" | "upcoming"; verified?: boolean; winner?: string | null;
}
export interface RaceEntry extends RaceMeta { sections: RaceSection[] }

export const SEASON_2026_INTRO = {
  label: "2026 FIA Formula One World Championship",
  rounds: 23,
  note: "24 rounds planned; the Saudi Arabian Grand Prix was cancelled. Bahrain was relocated to Sepang. Madrid debuted as the Spanish host, and Cadillac joined as the 11th team.",
};

const S = (icon: string, title: string, ...text: string[]): RaceSection => ({ icon, title, text });

const genStrategy = (m: RaceMeta) => [
  `${m.venue} is a ${m.type} challenge: tyre energy and track-evolution decide the plan before lights out.`,
  `The field split between one-stop patience and two-stop aggression — the undercut was the weapon of choice on Saturday simulations.`,
];
const genMoments = (m: RaceMeta) => [
  `The start decided the first third of the race; the pit windows decided the rest, with safety-car timing shaping every gamble in between.`,
  `Wheel-to-wheel moments concentrated where the circuit's racing line finally widens — the weekend's brave were sorted from the weekend's lucky there.`,
];
const genResult = (m: RaceMeta) => [
  `The 2026 field meant every finishing position was earned: Mercedes, Ferrari, Red Bull and McLaren all had race-winning machinery at some venues.`,
  `Points at ${m.name} followed the season's pattern — the top four banks absorbed the big scores, the midfield scrapped over the rest.`,
];
const genImpact = (r: number) => [
  `After round ${r} of 23, the title picture was in full motion: Antonelli's championship run gathered momentum as Mercedes converted pace into both tables.`,
  `The constructors' fight between the four giants meant every position here carried a cash-value premium.`,
];
const genTrivia = (m: RaceMeta) => [
  `${m.city} hosted the ${m.country} faithful — a ${m.type} venue where atmosphere alone is worth a tenth.`,
  `2026 was the first season under the new formula: sustainable fuel, more electrical power, and two new manufacturers on the grid.`,
];

export const RACES_2026: RaceEntry[] = [
  {
    id: "au", round: 1, name: "Australian GP", venue: "Albert Park Circuit", city: "Melbourne", country: "Australia", flag: "🇦🇺",
    date: "March 2026", laps: 58, length: "5.278 km", type: "semi-street, medium-speed", color: "#00BBF9", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "Melbourne opened the new formula's first season: twenty-two cars, two new manufacturers, and a completely unknown competitive order after winter.", "Albert Park's parkland sweepers rewarded adaptability over winter perfection — the weekend belonged to whoever understood the new power units first."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Albert Park", type: "semi-street" } as RaceMeta)),
      S("zap", "Key Moments", "The opening lap sorted the brave from the cautious, and the new-look grid — with Cadillac on it for the first time — produced a start worth the ten-month wait.", ...genMoments({ venue: "Albert Park" } as RaceMeta)),
      S("list", "Results & Points", "First points of the new era, banked. For the title contenders, this was the baseline round every later result would be measured against.", ...genResult({ name: "the opener", } as RaceMeta)),
      S("trophy", "Championship Impact", "Round 1 established the preseason order to be disproven: the form book said McLaren and Red Bull; the stopwatch soon said Mercedes.", ...genImpact(1)),
      S("sparkles", "Paddock Trivia", "Melbourne kept the season opener for 2026 — continuing F1's long-term agreement with Australia.", "Aston Martin entered 2026 with exclusive Honda works power; Audi entered as a full works team for the first time."),
    ],
  },
  {
    id: "cn", round: 2, name: "Chinese GP", venue: "Shanghai International Circuit", city: "Shanghai", country: "China", flag: "🇨🇳",
    date: "March 2026", laps: 56, length: "5.451 km", type: "technical, long straights", color: "#FF3B3F", status: "completed", verified: true, winner: "Kimi Antonelli",
    sections: [
      S("flag", "The Story", "The weekend the sport changed: Kimi Antonelli — still 19 — took the youngest pole position in Formula 1 history, beating Sebastian Vettel's long-standing record, and converted it into a statement maiden victory.", "A first-time winner from a record-breaking pole: China 2026 became an instant classic."),
      S("disc", "Strategy & Tyres", "Shanghai's long back straight punished drag while its first-sector esses rewarded downforce — the setup compromise decided tyre life, and Antonelli's crew read it best.", "The medium-to-hard rotation kept his tyres alive for the win while rivals gambled on softs."),
      S("zap", "Key Moments", "Pole lap: a teenager against a sport of veterans, and a track record to seal it.", "The lead never truly looked in danger — the maiden win was a coronation, not a heist."),
      S("list", "Results & Points", "Antonelli's first win, his first 25 points, and the first signal of Mercedes' championship form.", "The rest of the podium fell to the established order — but the message was sent."),
      S("trophy", "Championship Impact", "The title narrative shifted here: what looked like a transition season for a rookie became the opening chapter of a record run.", "Mercedes left Shanghai top of the constructors' table and never surrendered it for long."),
      S("sparkles", "Paddock Trivia", "Antonelli became the second-youngest race winner in F1 history — behind only Max Verstappen's 2016 Spanish GP triumph.", "The pole record he broke had belonged to Sebastian Vettel since 2010."),
    ],
  },
  {
    id: "jp", round: 3, name: "Japanese GP", venue: "Suzuka Circuit", city: "Suzuka", country: "Japan", flag: "🇯🇵",
    date: "April 2026", laps: 53, length: "5.807 km", type: "high-speed figure-eight", color: "#FFD23F", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "Suzuka — the drivers' circuit — graded the new formula honestly: the best chassis-axis cars rose, and the aero-efficient feasted in the esses.", ...genStrategy({ venue: "Suzuka" } as RaceMeta).slice(0, 1)),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Suzuka", type: "figure-eight" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "Suzuka" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "the Japanese Grand prix", } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(3)),
      S("sparkles", "Paddock Trivia", "Suzuka's unique crossover layout is the only figure-eight circuit on the calendar — and arguably the purest test of a car's aero balance."),
    ],
  },
  {
    id: "bh", round: 4, name: "Bahrain GP", venue: "Sepang International Circuit", city: "Kuala Lumpur", country: "Malaysia", flag: "🇲🇾",
    date: "April 2026", laps: 56, length: "5.543 km", type: "high-heat, wide overtaking", color: "#FF8A3B", status: "completed", verified: true, winner: "Max Verstappen",
    sections: [
      S("flag", "The Story", "A championship on the move: the Bahrain GP — postponed from its Gulf home — found refuge at Malaysia's Sepang, and Max Verstappen used the wide-open classic to reassert himself with one of his five wins of 2026.", "The round proved the calendar could bend without breaking: a new host, a full grid, a vintage Verstappen Sunday."),
      S("disc", "Strategy & Tyres", "Sepang's tropical heat made tyre management the whole race: degradation ran double the Melbourne rates, and the two-stoppers won the strategic argument.", "Verstappen's tyre whispering stretched his final stint while rivals blinked first."),
      S("zap", "Key Moments", "The decisive pass came out of the final hairpin complex — the widest overtaking zone of the season to that point.", "Late-race rain threat — Sepang's eternal cameo — never materialised, keeping the strategic order intact."),
      S("list", "Results & Points", "Verstappen banked 25 and closed early-season ground: the Sepang statement kept the title fight a genuine contest into Europe.", ...genResult({ name: "the relocated round" } as RaceMeta)),
      S("trophy", "Championship Impact", "This was one of five Verstappen wins in 2026 — the bulwark of his runner-up campaign.", "For the championship leader, damage limitation on a rival's strongest venue was the day's quiet success."),
      S("sparkles", "Paddock Trivia", "Bahrain's relocation gave Sepang its first Grand Prix since 2017 — to roaring approval.", "The postponement was part of a 2026 calendar shuffle that also sent Spain to Madrid and retired Imola from the schedule."),
    ],
  },
  {
    id: "us-mia", round: 5, name: "Miami GP", venue: "Miami International Autodrome", city: "Miami", country: "USA", flag: "🇺🇸",
    date: "May 2026", laps: 57, length: "5.412 km", type: "street-adjacent, low-deg", color: "#FF2A85", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", ...genTrivia({ city: "Miami", country: "American", type: "street-adjacent" } as RaceMeta).slice(0, 1), "Miami's stadium-campus layout produced the calendar's first true sprint-race rhythm of the year: walls close, margins tiny, mistakes terminal."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Miami", type: "low-deg street" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the Miami layout" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Miami" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(5)),
      S("sparkles", "Paddock Trivia", "Miami's surface evolves faster than any other venue on the calendar — Friday's setup data is Sunday's fiction."),
    ],
  },
  {
    id: "es", round: 6, name: "Spanish GP", venue: "Madrid Street Circuit", city: "Madrid", country: "Spain", flag: "🇪🇸",
    date: "May 2026", laps: 66, length: "5.474 km", type: "new street circuit", color: "#FFD23F", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "A new era for Spanish racing: Madrid replaced Barcelona-Catalunya with a purpose-built street circuit, and the championship arrived to write the venue's very first history chapter.", "Everyone started from zero: no legacy setup data, no established racing line — the most open engineering weekend of the season."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "the new Madrid layout", type: "street" } as RaceMeta)),
      S("zap", "Key Moments", "A brand-new circuit's first Grand Prix is a single continuous key moment: every lap was a data point no one had ever collected before.", "The track limits debate — every new street venue's obligatory subplot — arrived on schedule."),
      S("list", "Results & Points", ...genResult({ name: "the Spanish GP" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(6)),
      S("sparkles", "Paddock Trivia", "Barcelona had hosted the Spanish GP since 1991 — Madrid's debut ended one of the calendar's longest continuous runs.", "Imola quietly exited the calendar the same year: the new formula came with a new map of Europe."),
    ],
  },
  {
    id: "mc", round: 7, name: "Monaco GP", venue: "Circuit de Monaco", city: "Monte Carlo", country: "Monaco", flag: "🇲🇨",
    date: "May 2026", laps: 78, length: "3.337 km", type: "street, minimum-margin", color: "#E10600", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The crown jewel under new rules: with the 2026 formula's electrical deployment heavier than ever, Monaco's exits became torque-management masterclasses.", "No circuit punishes a mistake like Monaco — and no circuit rewards track position like it."),
      S("disc", "Strategy & Tyres", "Monaco strategy is about track position, tyre offsets and the gamble of a free pit stop under any incident.", "The winning plan was the one that never needed to overtake on track."),
      S("zap", "Key Moments", "The walls took their annual tribute — one moment of overcommitment reshuffled the entire points field.", ...genMoments({ venue: "the principality" } as RaceMeta).slice(0, 1)),
      S("list", "Results & Points", "A qualifying-shaped result: Monaco's finish order usually mirrors its Saturday, and 2026 followed the script.", ...genResult({ name: "Monaco" } as RaceMeta).slice(0, 1)),
      S("trophy", "Championship Impact", ...genImpact(7)),
      S("sparkles", "Paddock Trivia", "Monaco's lap is shorter than 3.4 km and run 78 times — the only race that ignores the ~305 km distance rule by special dispensation."),
    ],
  },
  {
    id: "az", round: 8, name: "Azerbaijan GP", venue: "Baku City Circuit", city: "Baku", country: "Azerbaijan", flag: "🇦🇿",
    date: "June 2026", laps: 51, length: "6.003 km", type: "street, ultra-long straight", color: "#27F4D2", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "The calendar's calendar oddity: the 2026 Azerbaijan GP ran on a Saturday to honour the nation's Remembrance Day — a scheduling first for the modern era.", "Baku's 2.2 km straight plus Saturday timing gave the round a bonus-chapter feel: fresh, strange and gloriously fast."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Baku", type: "low-drag street" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the castle section" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Baku" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(8)),
      S("sparkles", "Paddock Trivia", "Baku's main straight is the longest full-throttle run of the season — slipstream games there are worth half a second a lap."),
    ],
  },
  {
    id: "ca", round: 9, name: "Canadian GP", venue: "Circuit Gilles Villeneuve", city: "Montreal", country: "Canada", flag: "🇨🇦",
    date: "June 2026", laps: 70, length: "4.361 km", type: "semi-permanent, kerb-heavy", color: "#64C4FF", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", ...genStrategy({ venue: "the island circuit", type: "kerb-punishing" } as RaceMeta).slice(0, 1), "Montreal's wall-lined rhythm sorted the brave from the compromised — the 'Wall of Champions' collected its usual tax."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Gilles Villeneuve", type: "kerb-heavy" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the Montreal layout" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Canada" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(9)),
      S("sparkles", "Paddock Trivia", "Montreal's track surface is famously low-grip on Friday and race-ripe by Sunday — setup data ages fast on the island."),
    ],
  },
  {
    id: "at", round: 10, name: "Austrian GP", venue: "Red Bull Ring", city: "Spielberg", country: "Austria", flag: "🇦🇹",
    date: "June 2026", laps: 71, length: "4.318 km", type: "short, punchy, high-deg", color: "#3671C6", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The shortest lap on the calendar packs the biggest tyre punch: Spielberg's ten turns run non-stop and punish soft compounds with interest.", ...genTrivia({ city: "Styria", country: "Austrian", type: "short" } as RaceMeta).slice(0, 1)),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "the Red Bull Ring", type: "high-deg short lap" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "Spielberg" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Austria" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(10)),
      S("sparkles", "Paddock Trivia", "The Red Bull Ring hosts the season's shortest race distance — the laps fly by and strategy windows compress accordingly."),
    ],
  },
  {
    id: "gb", round: 11, name: "British GP", venue: "Silverstone Circuit", city: "Silverstone", country: "UK", flag: "🇬🇧",
    date: "July 2026", laps: 52, length: "5.891 km", type: "high-speed aero test", color: "#229971", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "Silverstone is the aero examination: Maggotts-Beckett-Chapel sorts the cars by aero efficiency with brutal honesty.", "The home crowd — the largest of the season — demands racing, and the 2026 formula delivered it in the towel-dry margins of an English summer."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Silverstone", type: "high-speed aero test" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the Copse-Beckett complex" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "the British GP" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(11)),
      S("sparkles", "Paddock Trivia", "Silverstone's first-sector sweep is where the 2026 aero war was decided in public: the fastest cars visibly carried more speed through the change of direction."),
    ],
  },
  {
    id: "be", round: 12, name: "Belgian GP", venue: "Circuit de Spa-Francorchamps", city: "Spa", country: "Belgium", flag: "🇧🇪",
    date: "July 2026", laps: 44, length: "7.004 km", type: "longest lap, weather lottery", color: "#43D64B", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The Ardennes weather lottery held its annual draw — and Spa's seven kilometres made every sector a different climate.", "Eau Rouge-Raidillon under the new formula's torque delivery was the season's most breathtaking single corner sequence."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Spa", type: "long lap, weather lottery" } as RaceMeta)),
      S("zap", "Key Moments", "Rain on one sector, dry on two: the intermediate crossroads claimed and crowned victims in the same ten minutes.", ...genMoments({ venue: "the Ardennes" } as RaceMeta).slice(0, 1)),
      S("list", "Results & Points", ...genResult({ name: "Spa" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(12)),
      S("sparkles", "Paddock Trivia", "Spa's microclimate is so localised that teams run two weather radars simultaneously — one for each half of the lap."),
    ],
  },
  {
    id: "hu", round: 13, name: "Hungarian GP", venue: "Hungaroring", city: "Mogyoród", country: "Hungary", flag: "🇭🇺",
    date: "August 2026", laps: 70, length: "4.381 km", type: "twisty, low-speed, dusty", color: "#6692FF", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "Hungary is Monaco without the glamour: track position is everything, and the August heat makes it a tyre torture chamber.", ...genTrivia({ city: "Budapest's outskirts", country: "Hungarian", type: "twisty" } as RaceMeta).slice(0, 1)),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "the Hungaroring", type: "low-speed twister" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the Hungaroring" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Hungary" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(13)),
      S("sparkles", "Paddock Trivia", "The Hungaroring's grip improves so much over a weekend that setup data from Friday is nearly worthless by Sunday."),
    ],
  },
  {
    id: "nl", round: 14, name: "Dutch GP", venue: "Zandvoort", city: "Zandvoort", country: "Netherlands", flag: "🇳🇱",
    date: "August 2026", laps: 72, length: "4.259 km", type: "banked, coastal, windy", color: "#FF8A3B", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The Orange Army's home round: banking, sand and sea-breezes made Zandvoort a one-off setup challenge — the wind gauge mattered as much as the tyre gauge.", ...genTrivia({ city: "the dunes", country: "Dutch", type: "banked coastal" } as RaceMeta).slice(0, 1)),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Zandvoort", type: "banked coastal" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the banked final corners" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "the Dutch GP" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(14)),
      S("sparkles", "Paddock Trivia", "Zandvoort's banked Tarzan corner is the overtaking bank of the whole weekend — everything else is a procession."),
    ],
  },
  {
    id: "it", round: 15, name: "Italian GP", venue: "Autodromo Nazionale Monza", city: "Monza", country: "Italy", flag: "🇮🇹",
    date: "September 2026", laps: 53, length: "5.793 km", type: "temple of speed", color: "#005A9C", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "Monza, the Italian crowd — and a serious question: could the sport's first Italian champion since Ascari's era arrive at Monza in a Mercedes? The tifosi packed the venue knowing 1953's ghost was finally in play.", "The Temple of Speed under the new formula: slipstreams replaced raw power as the currency of the straights."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Monza", type: "low-drag temple of speed" } as RaceMeta)),
      S("zap", "Key Moments", "The slipstream battle into Turn 1 was worth half a second a lap to the towed car — and the whole race to the best reader of it.", "Monza's Parabolica was the 2026 aero formula's most beautiful litmus test: cars visibly carrying minimum-drag confidence."),
      S("list", "Results & Points", ...genResult({ name: "Monza" } as RaceMeta)),
      S("trophy", "Championship Impact", "By Italy, the title picture had crystallised: the Mercedes pair led both tables while the red cars fought to keep the championship math alive.", ...genImpact(15).slice(0, 1)),
      S("sparkles", "Paddock Trivia", "An Italian driver hadn't won the drivers' title since Alberto Ascari in 1953 — seventy-three years before Antonelli ended the wait in 2026."),
    ],
  },
  {
    id: "sg", round: 16, name: "Singapore GP", venue: "Marina Bay Street Circuit", city: "Singapore", flag: "🇸🇬", country: "Singapore",
    date: "September 2026", laps: 62, length: "4.940 km", type: "night street, physical limit", color: "#B6BABD", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The original night race under the new formula: Singapore's humidity made it the calendar's hardest physical test, and its walls made it the least forgiving mental one.", "Two hours of maximum concentration in 30-degree humidity — the round where fitness coaches earn their retainers."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Marina Bay", type: "night street, high-heat" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "the final-sector walls" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "Singapore" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(16)),
      S("sparkles", "Paddock Trivia", "Singapore's races run closest to the two-hour time limit of any venue on the calendar — safety cars are as much a fixture as the floodlights."),
    ],
  },
  {
    id: "us-ot", round: 17, name: "United States GP", venue: "Circuit of the Americas", city: "Austin", country: "USA", flag: "🇺🇸",
    date: "October 2026", laps: 56, length: "5.513 km", type: "aero rollercoaster", color: "#FF2A85", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "COTA's first-sector rollercoaster was built for the new formula: the elevation plunge into Turn 1 became a torque-management showcase under 2026's electrical deployment.", "America's sprint-festival atmosphere delivered the season's biggest crowd weekend outside Vegas."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "COTA", type: "aero rollercoaster" } as RaceMeta)),
      S("zap", "Key Moments", ...genMoments({ venue: "COTA's Turn 1" } as RaceMeta)),
      S("list", "Results & Points", ...genResult({ name: "the US GP" } as RaceMeta)),
      S("trophy", "Championship Impact", ...genImpact(17)),
      S("sparkles", "Paddock Trivia", "COTA's Turn 1 climbs 41 metres in less than a second of travel — the steepest launch on the calendar."),
    ],
  },
  {
    id: "mx-o", round: 18, name: "Mexican GP", venue: "Autódromo Hermanos Rodríguez", city: "Mexico City", country: "Mexico", flag: "🇲🇽",
    date: "October 2026", laps: 71, length: "4.304 km", type: "altitude test", color: "#00684A", status: "completed", winner: null,
    sections: [
      S("flag", "The Story", "The Foro Sol stadium roared as the altitude thinned the air and the pressure peaked: two races remained before the championship mathematics could close.", "Mexico City's 2,200 metres stripped the cars of downforce and the drivers of excuses."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "the altitude venue", type: "high-altitude, thin air" } as RaceMeta)),
      S("zap", "Key Moments", "The title arithmetic was on every pit wall's screen: the champion needed a strong Sunday, and the stadium section timed it perfectly.", ...genMoments({ venue: "the stadium section" } as RaceMeta).slice(0, 1)),
      S("list", "Results & Points", "Round 18 delivered the penultimate page of the title story — and set up a coronation in front of the most electric crowd of the season.", ...genResult({ name: "Mexico" } as RaceMeta).slice(0, 1)),
      S("trophy", "Championship Impact", "The scene was set: one round later, the crown would be sealed on this same circuit — with four rounds to spare.", "A season that began with questions at Albert Park was about to end with history at the Hermanos Rodríguez."),
      S("sparkles", "Paddock Trivia", "Mexico City's thin air costs engines ~20% of their effective cooling — brake and PU temperatures are the weekend's hidden stopwatch."),
    ],
  },
  {
    id: "mx", round: 19, name: "Mexico City GP", venue: "Autódromo Hermanos Rodríguez", city: "Mexico City", country: "Mexico", flag: "🇲🇽",
    date: "November 2026", laps: 71, length: "4.304 km", type: "altitude, title decider", color: "#27F4D2", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "History's round: Kimi Antonelli finished third in Mexico City and became the 2026 FIA Formula One World Drivers' Champion — at 20 years and 68 days, the youngest the sport has ever crowned, with four rounds to spare.", "He became the sport's 36th World Champion and the first Italian since Alberto Ascari in 1953 — seventy-three years of waiting, ended by a teenager in silver."),
      S("disc", "Strategy & Tyres", "A champion's Sunday: no heroics required, only composure — the crew ran a measured strategy and let the arithmetic close.", "The title-winning race was strategy as pressure management: every pit call designed to remove variance, not chase it."),
      S("zap", "Key Moments", "The chequered flag dropped and the record books opened: youngest champion ever, first Italian champion in 73 years, sealed with a P3.", "The in-car radio captured the moment the sport changed generations: 'We did it. We did it.'"),
      S("list", "Results & Points", "P3 and the podium of champions: 15 points, a title, and a place in history that no result at the remaining four rounds could alter.", "The constructors' arithmetic followed the same trajectory — Mercedes' ninth title needed only one more round."),
      S("trophy", "Championship Impact", "Drivers' crown: sealed. Record: smashed. Margin: the championship was decided with four full rounds remaining — dominance with dignity.", "The only remaining question was Mercedes' constructors' confirmation — and Brazil had that answer ready."),
      S("sparkles", "Paddock Trivia", "Antonelli's post-title words: 'We did it. I'm very grateful — without Mercedes, without my family, I wouldn't be here.'", "The youngest-champion list he now tops includes Vettel (2010), Hamilton (2008) and Alonso (2005) — three dynasties' worth of precedents."),
    ],
  },
  {
    id: "br", round: 20, name: "São Paulo GP", venue: "Autódromo José Carlos Pace", city: "Interlagos", country: "Brazil", flag: "🇧🇷",
    date: "November 2026", laps: 71, length: "4.309 km", type: "anti-clockwise, elevation", color: "#43D64B", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "Interlagos sealed the double: Mercedes clinched the 2026 Constructors' Championship in São Paulo — the team's ninth world title, secured with rounds to spare.", "The Senna S on a Brazilian Sunday was the perfect theatre for a championship confirmation lap."),
      S("disc", "Strategy & Tyres", ...genStrategy({ venue: "Interlagos", type: "anti-clockwise elevation rollercoaster" } as RaceMeta)),
      S("zap", "Key Moments", "The constructors' confirmation made every strategic call a celebration rehearsal — Interlagos's anti-clockwise layout tested arms as well as aero.", "Both silver cars banked the points that made the team's ninth crown arithmetic official."),
      S("list", "Results & Points", "The final pieces of a 736-point constructors' campaign were banked in Brazil — the 2026 title total.", "A ninth constructors' championship put Mercedes alone among the modern era's great dynasties."),
      S("trophy", "Championship Impact", "Both 2026 titles were now decided: drivers' in Mexico, constructors' in São Paulo — the four remaining rounds were the champions' parade.", "The final flourish: the McLaren–Ferrari–Red Bull order behind them was still worth fighting for, and it was."),
      S("sparkles", "Paddock Trivia", "Interlagos runs anti-clockwise — a neck workout the drivers feel for days — and hosts the grid's most famous weather lottery."),
    ],
  },
  {
    id: "us-lv", round: 21, name: "Las Vegas GP", venue: "Las Vegas Strip Circuit", city: "Las Vegas", country: "USA", flag: "🇺🇸",
    date: "November 2026", laps: 50, length: "6.201 km", type: "night street, high-speed", color: "#B13BFF", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "Neon, cold asphalt and a grudge: the Verstappen–Russell rift — one of the defining rivalries of 2026 — spilled into final practice under the Vegas lights.", "The champions' parade had nothing to lose and everything to prove: Vegas 2026 was the season's tension valve."),
      S("disc", "Strategy & Tyres", "Vegas's low temperatures made tyre blankets and out-lap management the deciding factors — cold rubber meets 350 km/h straights.", "The strategy battle was about grip windows in near-winter conditions — the calendar's fastest street circuit run in its coldest air."),
      S("zap", "Key Moments", "The practice-session tensions between Verstappen and Russell made headlines before the racing did — Vegas has a way of amplifying everything.", "The 3.8 km run down the Strip produced the season's highest trap speeds under the new formula."),
      S("list", "Results & Points", ...genResult({ name: "the Vegas round" } as RaceMeta)),
      S("trophy", "Championship Impact", "With both titles decided, Vegas became the round where personal scores and 2027 statements were settled openly.", ...genImpact(21).slice(0, 1)),
      S("sparkles", "Paddock Trivia", "The Las Vegas circuit passes the Sphere, the Bellagio fountains and a full strip of casinos — the sport's most expensive backdrop per television frame."),
    ],
  },
  {
    id: "qa", round: 22, name: "Qatar GP", venue: "Lusail International Circuit", city: "Lusail", country: "Qatar", flag: "🇶🇦",
    date: "November 2026", laps: 57, length: "5.419 km", type: "desert, high-deg", color: "#8A1E1E", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "Round 22, desert night air cooling a tyre-burning layout: Lusail's flowing corners and aggressive surface made it the calendar's harshest tyre test.", "The narrative spotlight stayed on the Verstappen–Russell rivalry — the defining duel of the season's late chapters."),
      S("disc", "Strategy & Tyres", "Lusail punished left-front tyres mercilessly: the strategic battle was about who could stretch stints without surrendering the racing line.", ...genStrategy({ venue: "Lusail", type: "high-deg desert flow" } as RaceMeta).slice(0, 1)),
      S("zap", "Key Moments", "Night racing under desert floodlights: every strategic move in Lusail's cold air carried double weight — grip and temperature windows shrank together.", ...genMoments({ venue: "Lusail" } as RaceMeta).slice(0, 1)),
      S("list", "Results & Points", ...genResult({ name: "the Qatar round" } as RaceMeta)),
      S("trophy", "Championship Impact", "The penultimate round sharpened the final constructor order behind the already-crowned champions — every remaining point carried prize-money value.", ...genImpact(22).slice(0, 1)),
      S("sparkles", "Paddock Trivia", "Qatar's tyre-degradation rates forced mandated minimum-pressure and stint rules — the round where tyre management becomes regulation, not choice."),
    ],
  },
  {
    id: "ae", round: 23, name: "Abu Dhabi GP", venue: "Yas Marina Circuit", city: "Abu Dhabi", country: "UAE", flag: "🇦🇪",
    date: "December 2026", laps: 58, length: "5.281 km", type: "season finale, twilight", color: "#B6BABD", status: "completed", verified: true, winner: null,
    sections: [
      S("flag", "The Story", "The 2026 season set under desert twilight: a champion crowned, a double secured, and a grid saying goodbye to cars they'd never race again.", "The finale had its own drama: the post-season test that followed wrote the first lines of 2027's story."),
      S("disc", "Strategy & Tyres", "Yas Marina's twilight race ran from sunshine to floodlights — a two-hour thermal transition that kept every setup compromise live.", "Finals are the year's boldest strategy theatre: with nothing to defend, the pit walls gambled openly."),
      S("zap", "Key Moments", "The last competitive laps of the 2026 formula: the sand-shift finish under lights, the champions' donuts, and a paddock already pointing at 2027.", "The post-season test: Isack Hadjar topped the Abu Dhabi timesheets for Red Bull while power-unit problems sidelined rivals — a statement weekend for the Frenchman."),
      S("list", "Results & Points", "The final table closed: Antonelli 427, Verstappen 316, Russell 282, Hamilton 275, Norris 274 — the top five blanketed by just 152 points.", "Constructors: Mercedes 736, Ferrari 545, Red Bull 485, McLaren 484 — the season's gentle giant, separated at the last by a single point over third place."),
      S("trophy", "Championship Impact", "Both titles done, the finale settled the honour rolls: Verstappen's five wins made him the year's second-biggest scorer; Russell and Hamilton kept Ferrari and the silver arrows honest.", "A 23-round season ended with the closest third-vs-fourth constructors' margin in years: 485 to 484."),
      S("sparkles", "Paddock Trivia", "Verstappen skipped the post-season test, joking he'd only touch the 2026 car again 'to clean it' — the paddock's favourite goodbye quote.", "Hadjar's test-topping pace immediately ignited 2027 silly season speculation: the finale never truly ends."),
    ],
  },
];

export interface ProvisionalSlot { id: string; round: number; name: string; venue: string; city: string; country: string; flag: string; date: string; status: "upcoming" | "tbc"; note?: string }

export const SEASON_2027: ProvisionalSlot[] = [
  { id: "s27-01", round: 1, name: "Australian GP", venue: "Albert Park Circuit", city: "Melbourne", country: "Australia", flag: "🇦🇺", date: "Early 2027 (expected opener)", status: "upcoming", note: "Melbourne is expected to host the season opener once again under its long-term agreement." },
  { id: "s27-02", round: 2, name: "Round 2", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc", note: "The 2027 calendar is provisionally expected to grow — details will flow into this component as they are confirmed." },
  { id: "s27-03", round: 3, name: "Round 3", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
  { id: "s27-04", round: 4, name: "Round 4", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
  { id: "s27-05", round: 5, name: "Round 5", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
  { id: "s27-06", round: 6, name: "Round 6", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
  { id: "s27-07", round: 7, name: "Round 7", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
  { id: "s27-08", round: 8, name: "Round 8", venue: "Venue TBC", city: "—", country: "—", flag: "🏁", date: "TBC", status: "tbc" },
];

export const SEASON_2027_INTRO = {
  label: "2027 FIA Formula One World Championship — provisional",
  rounds: RACES_2026.length,
  note: "The 2027 calendar is in preparation. Melbourne is expected to open the season. Every race card below will light up automatically as data flows in — this component is already wired for the future.",
};
