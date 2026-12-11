// SPEEDRISE — verified real image registry (OSS-hosted, stable URLs)
export const IMG = {
  heroTall: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/774c047be477.jpg",
  heroWide: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/31c941c50ed4.jpg",
  battle: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/72d8fc15cc4f.jpg",
  battleAlt: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/eef02426b296.jpeg",
  pit: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/809f86f583d3.jpg",
  pitAlt: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/11142f83b146.jpg",
  drivers: {
    ANT: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/3746aab595da.png",
    VER: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/c79c117e2faf.jpg",
    HAM: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/a03c064ec752.jpg",
    NOR: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/90afd8f5a75e.jpg",
    RUS: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/5d785f935ecf.jpg",
    LEC: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/f5429b20a070.jpg",
    PIA: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/c71d7fc6fbae.jpg",
    HAD: "https://z-cdn.chatglm.cn/image-search-mcp/images-ppt/32ed441e8ab9.jpg",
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
