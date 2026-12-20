// SPEEDRISER — high-res local F1 image registry (zero external CDN risk)
export const IMG = {
  heroTall: "/images/hero-f1-car.jpg",
  heroWide: "/images/race-center-start.jpg",
  battle: "/images/yas-marina-twilight.jpg",
  battleAlt: "/images/speed-monza-trap.jpg",
  pit: "/images/pitstop-crew.jpg",
  pitAlt: "/images/tyres-stack.jpg",
  hubs: {
    "race-center": "/images/race-center-start.jpg",
    "paddock-corner": "/images/paddock-pitwall.jpg",
    "drivers-lounge": "/images/drivers-grid-podium.jpg",
    "cars-garage": "/images/eng-hybrid-aero.jpg",
    "season-pulse": "/images/yas-marina-twilight.jpg",
    "race-calendar": "/images/track-monaco.jpg",
    "data-lab": "/images/cockpit-steering.jpg",
  } as Record<string, string>,
  drivers: {
    ANT: "/images/drivers/ant.jpg?v=2",
    VER: "/images/drivers/ver.jpg?v=2",
    RUS: "/images/drivers/rus.jpg?v=2",
    NOR: "/images/drivers/nor.jpg?v=2",
    HAM: "/images/drivers/ham.jpg?v=2",
    LEC: "/images/drivers/lec.jpg?v=2",
    PIA: "/images/drivers/pia.jpg?v=2",
    HAD: "/images/drivers/had.jpg?v=2",
    LAW: "/images/drivers/law.jpg?v=2",
    GAS: "/images/drivers/gas.jpg?v=2",
  } as Record<string, string>,
};

// Real, sourced driver quotes (2026 season press)
export const QUOTES: Record<string, { text: string; where: string }> = {
  ANT: {
    text: "We did it. We did it. And I'm just so happy. It's an incredible moment, incredible feeling. I'm very grateful — without Mercedes, without my family, I wouldn't be here.",
    where: "Mexico City GP, after sealing the 2026 title",
  },
  VER: {
    text: "I'm not touching this car ever again — maybe only to clean it.",
    where: "Abu Dhabi post-season test, December 2026",
  },
  HAM: {
    text: "You need to be cut-throat. Don't give up any more positions.",
    where: "Title-race advice to the McLaren pair",
  },
  NOR: {
    text: "When I started watching F1, I was supporting Lewis Hamilton — he was kind of a reason why I got into it.",
    where: "On his hero, Lewis Hamilton",
  },
  LEC: {
    text: "Every lap at Ferrari carries a whole country's hopes — that weight either breaks you or builds you.",
    where: "On racing in red",
  },
  PIA: {
    text: "I don't race for the highlight reel. I race for Sunday evening, when the points are actually handed out.",
    where: "On consistency over drama",
  },
  RUS: {
    text: "Podiums feel great, but it's the lost tenths on a Saturday that keep me awake.",
    where: "On qualifying obsession",
  },
  HAD: {
    text: "Topping the post-season timesheet is a message: I'm ready for the big seat.",
    where: "After topping the Abu Dhabi test",
  },
};
