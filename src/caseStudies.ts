// Case study content for the portfolio.
// Text supports **bold** and [link text](https://url) inline.
// Media without a `src` renders as a placeholder; add a `src` (e.g. "/assets/...") to show a real image.
// Set `protected: true` on a section to put it behind the NDA code screen.

export type ProjectTone = "violet" | "peach";

// The uncropped screenshot behind a crop: the full view opens on the crop, then zooms out to this.
export type FullShot = {
  src: string;
  size: [number, number];
  // Where the crop sits in the full screenshot, as fractions: x, y, width, height.
  crop: [number, number, number, number];
};

export type MediaFrame = {
  src: string;
  // Natural size in pixels, so the layout is stable before the image loads.
  size: [number, number];
  label?: string;
  full?: FullShot;
  // Tags one screenshot in a row as a dropped version or the one that shipped.
  status?: "dropped" | "shipped";
  // Draws a browser window bar on top. Full desktop screenshots get one automatically.
  browser?: boolean;
  // Photos of paper sketches: keep them phone-sized, but never inside an iPhone frame.
  noDevice?: boolean;
};

export type MediaItem = {
  caption: string;
  kind?: "image" | "video";
  src?: string;
  // Cover frame shown before a video plays.
  poster?: string;
  // Describes the media for screen readers when no visible caption is shown.
  alt?: string;
  size?: [number, number];
  // Screenshots shown side by side at the same height.
  row?: MediaFrame[];
  // Stack the row's screenshots one above the other, each at full width.
  stack?: boolean;
  // Show the row's screenshots two per line, in a grid (four make a 2 by 2).
  grid?: boolean;
  // Take the full width of a group instead of sharing a row.
  wide?: boolean;
  full?: FullShot;
  // Marks a screenshot in a decision as a version that was dropped or one that shipped.
  status?: "dropped" | "shipped";
  // Phone screens: keeps a row of tall screens to a comfortable width instead of filling the column.
  phone?: boolean;
  // Draws a browser window bar on top. Full desktop screenshots get one automatically.
  browser?: boolean;
};

export type CardItem = {
  title: string;
  body: string;
};

export type Stat = {
  value: string;
  label: string;
};

export type JourneyLane = {
  name: string;
  role: string;
  about: string;
  steps: Array<{ title: string; body: string; media?: MediaItem }>;
};

export type ChangeItem = {
  area?: string;
  title: string;
  // The fuller story of the change, shown as the main paragraph.
  detail?: string;
  // The change told in three beats: what I noticed, what I did, and why it works.
  noticed?: string;
  did?: string;
  why?: string;
  // More paragraphs under the main one.
  details?: string[];
  before?: string;
  after: string;
  // Short key points shown as chips.
  highlights?: string[];
  media?: MediaItem;
  // An interactive prototype shown in place of the media.
  prototype?: "sf-feed";
};

export type DecisionOption = {
  title: string;
  body: string;
  chosen?: boolean;
  badge?: string;
  // Why this option was set aside. Marks the option as dropped.
  dropped?: string;
};

export type DecisionItem = {
  title: string;
  hook: string;
  before: string[];
  turningIntro: string;
  options: DecisionOption[];
  reasoning: string[];
  next: string[];
  nextList?: string[];
  result: string[];
  media?: MediaItem[];
};

// A process step. With a `title`, it shows as its own block with fuller text, chips and a screenshot.
// A clickable walkthrough: one screen and one line at a time, and a tap moves the story on.
export type WalkPerson = { key: string; name: string; side: string; avatar: string; color: string };
export type WalkStep = {
  who: string;
  screen: string;
  device: "phone" | "desktop";
  // Where the tap lands, as a share of the screen's width and height.
  x: number;
  y: number;
  action: string;
  line: string;
  banner?: { title: string; body: string };
  toast?: string;
};
export type Walkthrough = { people: WalkPerson[]; steps: WalkStep[]; end: { title: string; body: string } };

export type ProcessStep = {
  label: string;
  body: string;
  title?: string;
  details?: string[];
  points?: string[];
  // A plain bullet list under the text.
  bullets?: string[];
  media?: MediaItem;
  // A second image under the first, for example screenshots under a comparison table.
  moreMedia?: MediaItem;
};

type SectionBase = {
  id: string;
  nav: string;
  eyebrow: string;
  title: string;
  intro?: string;
  // Longer write-up under the intro: paragraphs, each with an optional label.
  story?: StoryBlock[];
  protected?: boolean;
};

export type StoryBlock = { label?: string; text: string | string[] };

export type CaseSection = SectionBase &
  (
    | {
        kind: "problem";
        // Optional business goals, shown as numbered cards before the pain points.
        goalsIntro?: string;
        goals?: CardItem[];
        pains?: CardItem[];
        // Optional callout, for example what competitors offered.
        note?: CardItem;
        media?: MediaItem;
        // Each row reads Challenge, Goal and, optionally, Constraint.
        mapping: Array<[string, string, string?]>;
      }
    | { kind: "journey"; video?: MediaItem; walkthrough?: Walkthrough; lanes: JourneyLane[] }
    | {
        kind: "solution";
        items: ChangeItem[];
        variants?: { title: string; intro: string; items: Array<{ count: string; name: string; body: string }> };
      }
    | { kind: "decisions"; items: DecisionItem[] }
    | {
        kind: "system";
        // A highlighted panel under the intro.
        highlight?: CardItem;
        levels?: CardItem[];
        // Screenshots of the system itself, shown under the levels.
        levelsMedia?: MediaItem;
        patterns?: CardItem[];
        tokens?: Array<{ sample: "type" | "color" | "icons"; label: string; value: string }>;
        // Groups of component screenshots, shown under the pattern cards.
        gallery?: MediaItem[];
        note?: CardItem;
      }
    | { kind: "process"; steps: ProcessStep[]; notes?: CardItem[]; media?: MediaItem }
    | { kind: "future"; tag: string; items: CardItem[]; media?: MediaItem[] }
    | { kind: "learnings"; items: CardItem[] }
    | { kind: "outcome"; before: string; after: string; stat: Stat; beforeStat?: Stat; feedback?: string }
  );

export type CaseStudy = {
  slug: string;
  // The case study's brand color. Every accent inside it (tags, numbers, highlights, the
  // contents rail, the contact panel) uses it. Left out, it falls back to the site's black.
  brand?: string;
  cardTitle: string;
  // Phone screenshots sit inside an iPhone frame.
  iphoneFrames?: boolean;
  cardSummary: string;
  proof: string;
  tone: ProjectTone;
  image: string;
  imageClass?: string;
  // The heading carries the hook: the problem and what changed, in one line.
  headline: string;
  summary: string;
  // More paragraphs under the summary.
  lead?: string[];
  stats: Stat[];
  meta: Array<[string, string]>;
  hero: MediaItem;
  // The address in the browser bar on desktop screenshots, like the walkthrough video preview.
  browserUrl?: string;
  // Phone screens shown side by side in the Keep exploring card, in place of the card image.
  previewScreens?: string[];
  sections: CaseSection[];
};

// ---------- Cart Abandonment screenshots ----------
// Bumped whenever these screenshots are replaced, so browsers fetch the new files.
const CA_VERSION = "2026-11-18";

const caSizes = {
  "dashboard-overview": [1945, 1010],
  dashboard: [1945, 2000],
  "email-list": [2000, 560],
  "rule-engine": [1065, 522],
  "email-drawer": [2000, 1347],
  "settings-general": [2000, 1140],
  "integrations-webhook": [2000, 780],
  "integrations-ottokit": [2000, 720],
  "nav-per-report": [2000, 330],
  "nav-page-tabs": [2000, 330],
  "nav-pill-tabs": [2000, 330],
  "nav-dropdown": [2000, 330],
  "topbar-live": [1100, 360],
  "email-report": [2000, 1180],
  "email-report-top": [2000, 720],
  "email-logs": [2000, 1110],
  "logs-full-page": [2000, 1511],
  "logs-drawer": [2000, 1220],
  "dashboard-switch": [2000, 990],
  "dashboard-v1": [1911, 950],
  "dashboard-v2-order": [2000, 660],
  "dashboard-v2-revenue": [2000, 660],
  "popup-no-thanks": [865, 1380],
  "popup-required": [865, 1260],
  "popups-list": [2000, 470],
  "popup-preview": [825, 464],
  "spectra-editor": [2000, 1251],
  "pro-dashboard": [905, 465],
  "pro-emails": [2000, 590],
  "old-report": [2000, 1548],
  "old-tabs": [1100, 360],
  "old-report-cards": [1766, 630],
  "old-email-list": [1760, 700],
  "old-cart": [1766, 840],
  "old-editor": [1760, 1060],
  "popup-in-plugin": [865, 1460],
  "popup-rules": [1093, 1347],
} satisfies Record<string, [number, number]>;

type CaShot = keyof typeof caSizes;

// Full screenshots behind the crops, and each crop's box in pixels (x, y, width, height).
const caFull: Partial<Record<CaShot, [string, [number, number], [number, number, number, number]]>> = {
  "dashboard-overview": ["full/dashboard", [1945, 2000], [0, 0, 1945, 1010]],
  "email-list": ["full/email-list", [2000, 1347], [0, 0, 2000, 560]],
  "rule-engine": ["full/rule-engine", [2000, 1347], [920, 268, 1065, 522]],
  "settings-general": ["full/settings-general", [2000, 1347], [0, 0, 2000, 1140]],
  "integrations-webhook": ["full/integrations-webhook", [2000, 1347], [0, 0, 2000, 780]],
  "integrations-ottokit": ["full/integrations-ottokit", [2000, 1347], [0, 0, 2000, 720]],
  "nav-per-report": ["full/nav-per-report", [2000, 1511], [0, 0, 2000, 330]],
  "nav-page-tabs": ["full/nav-page-tabs", [2000, 1347], [0, 0, 2000, 330]],
  "nav-pill-tabs": ["full/nav-pill-tabs", [2000, 1347], [0, 0, 2000, 330]],
  "nav-dropdown": ["full/nav-dropdown", [2000, 1347], [0, 0, 2000, 330]],
  "logs-drawer": ["full/logs-drawer", [2000, 1698], [0, 0, 2000, 1220]],
  "topbar-live": ["full/topbar-live", [2000, 1347], [0, 0, 1100, 360]],
  "email-report": ["full/email-report", [2000, 1347], [0, 0, 2000, 1180]],
  "email-report-top": ["full/email-report-top", [2000, 1347], [0, 0, 2000, 720]],
  "email-logs": ["full/email-logs", [2000, 1906], [0, 0, 2000, 1110]],
  "dashboard-switch": ["full/dashboard-switch", [2000, 1572], [0, 0, 2000, 990]],
  "dashboard-v1": ["full/dashboard-v1", [1911, 2000], [0, 0, 1911, 950]],
  "dashboard-v2-order": ["full/dashboard-v2-order", [2000, 1347], [0, 0, 2000, 660]],
  "dashboard-v2-revenue": ["full/dashboard-v2-revenue", [2000, 1347], [0, 0, 2000, 660]],
  "popup-no-thanks": ["full/popup-no-thanks", [1689, 2000], [795, 60, 865, 1380]],
  "popup-required": ["full/popup-required", [1689, 2000], [795, 160, 865, 1260]],
  "popup-in-plugin": ["full/popup-in-plugin", [1689, 2000], [795, 0, 865, 1460]],
  "popup-rules": ["full/popup-rules", [2000, 1347], [907, 0, 1093, 1347]],
  "old-tabs": ["full/old-tabs", [2000, 699], [0, 0, 1100, 360]],
  "old-report-cards": ["full/old-report-cards", [2000, 1547], [234, 200, 1766, 630]],
  "old-email-list": ["full/old-email-list", [2000, 824], [240, 0, 1760, 700]],
  "old-editor": ["full/old-editor", [2000, 1336], [240, 0, 1760, 1060]],
  "old-cart": ["full/old-cart", [2000, 1551], [234, 40, 1766, 840]],
  "pro-dashboard": ["full/pro-dashboard", [1916, 2000], [970, 1030, 905, 465]],
  "pro-emails": ["full/pro-emails", [2000, 1349], [0, 0, 2000, 590]],
  "popups-list": ["full/popups-list", [2000, 1347], [0, 0, 2000, 470]],
  "popup-preview": ["full/popup-preview", [1689, 2000], [815, 128, 825, 464]],
};

function ca(name: CaShot, label?: string): MediaFrame {
  const entry = caFull[name];
  const full: FullShot | undefined = entry
    ? {
        src: `/assets/cart-abandonment/${entry[0]}.webp?v=${CA_VERSION}`,
        size: entry[1],
        crop: [entry[2][0] / entry[1][0], entry[2][1] / entry[1][1], entry[2][2] / entry[1][0], entry[2][3] / entry[1][1]],
      }
    : undefined;
  return { src: `/assets/cart-abandonment/${name}.webp?v=${CA_VERSION}`, size: caSizes[name], label, full };
}

const caShot = (alt: string, name: CaShot): MediaItem => ({ caption: "", alt, ...ca(name) });
const caRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row });

const cartAbandonmentDecisions: DecisionItem[] = [
  {
    title: "Why Reports became a dropdown instead of more tabs",
    hook: "Every new feature wanted a place in the top navigation, and the top navigation only had so much room.",
    before: [
      "The old plugin had three tabs. As the plan grew to include Product Report, Email Logs, Integrations and Popup Templates, each report sitting as its own tab would have crowded the top bar.",
    ],
    turningIntro: "I explored four directions.",
    options: [
      {
        title: "A tab for each report",
        body: "One click to any report.",
        dropped: "The top bar fills up fast, and gets worse with every new report.",
      },
      {
        title: "Underline tabs inside a Reports page",
        body: "Keeps the top bar short.",
        dropped: "It adds a second row of navigation inside the page.",
      },
      {
        title: "Pill tabs beside the table title",
        body: "Compact and close to the data.",
        dropped: "Easy to miss, and hard to scale beyond two reports.",
      },
      {
        title: "A dropdown under Reports in the top bar",
        body: "Keeps the top bar short and groups the reports in one place. The trade-off is one extra click.",
        chosen: true,
      },
    ],
    reasoning: [
      "In discussion with the PM and developers, we chose the dropdown. It keeps the main navigation short, and new report types can be added without touching the top bar.",
    ],
    next: [
      "I designed the Reports dropdown with Email Report and Product Report, and kept the same table layout across both so they feel like one area.",
    ],
    result: [
      "It shipped. The live plugin's top bar has five items, Dashboard, Follow Up Emails, Reports, Integrations and Settings.",
    ],
    media: [
      { caption: "A tab for each report.", status: "dropped", alt: "Top bar with Email Logs and Product Report as separate tabs.", ...ca("nav-per-report"), wide: true },
      { caption: "Underline tabs inside a Reports page.", status: "dropped", alt: "Email Reports and Product Reports tabs above the table card.", ...ca("nav-page-tabs"), wide: true },
      { caption: "Pill tabs beside the table title.", status: "dropped", alt: "Emails Report and Product Report pill tabs inside the table card.", ...ca("nav-pill-tabs"), wide: true },
      { caption: "A dropdown under Reports.", alt: "Reports dropdown open with Email Report and Product Report.", ...ca("nav-dropdown"), wide: true },
      { caption: "The live top bar, with Reports open.", status: "shipped", alt: "The live top bar with the Reports dropdown showing Follow Up and Product.", ...ca("topbar-live"), wide: true },
    ],
  },
  {
    title: "Why Email Logs became a full page, not a side drawer",
    hook: "A store owner clicks on one abandoned cart. How much do they need to see, and where should it open?",
    before: [
      "In the new design, editing a follow-up email opened in a side drawer beside the list. Email Logs, the detailed view of one cart, needed a home too.",
    ],
    turningIntro: "There were two options.",
    options: [
      {
        title: "A side drawer",
        body: "Consistent with the email editor, and the list stays in view.",
        dropped: "Email Logs holds a lot, from scheduled emails to billing and shipping addresses and the full order. In a drawer, the addresses can't sit side by side and the order table gets cramped.",
        badge: "My first proposal",
      },
      {
        title: "A full page",
        body: "Room for every detail, with addresses side by side and a full order table. The trade-off is leaving the list, and a different pattern from the email editor.",
        chosen: true,
      },
    ],
    reasoning: [
      "I first proposed the drawer, for consistency. The PM and developers pushed for the full page, because this is a detailed report, not a quick edit. Looking at how much one cart holds, I agreed.",
      "The old plugin also showed these details on a full page, so existing users would recognise it.",
    ],
    next: [
      "I redesigned Email Logs as a full page, with email details first, then billing and shipping side by side, then the order items with totals.",
    ],
    result: [
      "The full page shipped. It reinforced something I now ask early. Is this a quick edit or a detailed read? The answer decides the pattern, not consistency alone.",
    ],
    media: [{ caption: "The drawer version, my first proposal.", status: "dropped", alt: "Email Log in a side drawer beside the list, with addresses, order items and scheduled emails.", ...ca("logs-drawer") }, { caption: "The full page version.", status: "shipped", alt: "Email Logs on a full page, with scheduled emails, billing and shipping, and order items.", ...ca("logs-full-page") }],
  },
  {
    title: "Why the dashboard chart always compares two numbers",
    hook: "A chart that changes when you click a card sounds clever. But would store owners ever know to click?",
    before: [
      "The old Report page had six number cards and no chart at all. Store owners could see totals, but not whether recovery was improving.",
    ],
    turningIntro: "There were two options.",
    options: [
      {
        title: "One chart that switches with the cards",
        body: "Click any metric card and the chart shows that metric, so one chart covers everything.",
        dropped: "The interaction is hidden. Store owners might never discover it, or not understand why the chart changed.",
      },
      {
        title: "A fixed chart comparing two metrics",
        body: "Recoverable revenue and recovered revenue, always shown together. Less flexible, but the most important story is always visible, how much was at risk and how much came back.",
        chosen: true,
      },
    ],
    reasoning: [
      "I chose the fixed comparison. The gap between the two lines is what a store owner actually cares about, and it shouldn't depend on finding a hidden click.",
    ],
    next: [
      "I designed the chart with both lines in the brand colors, a legend, and a date range picker that updates the cards and the chart together. I explored two dashboard versions; the first, refined over a few rounds, became the final design.",
    ],
    result: [
      "It shipped. The live dashboard shows the six cards above the comparison chart.",
    ],
    media: [
      { caption: "The chart follows the selected card.", status: "dropped", alt: "Recoverable Orders card selected, with a single-line chart below.", ...ca("dashboard-switch"), wide: true },
      caRow("Dashboard V1, a fixed two-line comparison, and V2 with Order and Revenue tabs beside a compact chart.", ca("dashboard-v1", "V1: a fixed two-line comparison"), ca("dashboard-v2-order", "V2: Order tab"), ca("dashboard-v2-revenue", "V2: Revenue tab")),
      { caption: "The live dashboard.", status: "shipped", alt: "The live Dashboard.", ...ca("dashboard"), wide: true }],
  },
  {
    title: "Why shoppers can skip the email popup",
    hook: "The store needs a shopper's email to recover their cart. But asking for it every time they tap Add to Cart can feel like a login wall.",
    before: [
      "The popup asks for an email when a shopper adds to cart, so the store can follow up if they leave. A shopper who isn't logged in might see it again and again.",
    ],
    turningIntro: "There were two options.",
    options: [
      {
        title: "Always require the email",
        body: "The store captures more emails.",
        dropped: "Shoppers who are just browsing get frustrated, wonder why it's needed, and may leave altogether.",
      },
      {
        title: "Let store owners make it optional",
        body: "Shoppers can tap “No thanks” and keep shopping. The store captures fewer emails at this step.",
        chosen: true,
      },
    ],
    reasoning: [
      "I designed it as a choice for the store owner, with an “Email Address Is Mandatory?” toggle. Skipping is a small risk, because most carts are abandoned at checkout, and checkout asks for the email anyway.",
      "By then they've chosen what to buy, so being asked feels necessary rather than annoying.",
    ],
    next: [
      "When the toggle is off, the popup shows a “No thanks” link with editable text. The template list counts “No thanks” clicks, so store owners can see how many shoppers skip and decide for themselves.",
    ],
    result: [
      "It shipped as part of Popup Templates in Pro. Store owners get to balance capturing emails against keeping shoppers happy, with the data to back their choice.",
    ],
    media: [
      { caption: "The popup with the email required.", alt: "Popup settings with Email Address Is Mandatory turned on.", ...ca("popup-required") },
      { caption: "The popup with “No thanks.”", status: "shipped", alt: "Popup settings with the email optional and a No Thanks text field.", ...ca("popup-no-thanks") },
    ],
  },
];

// ModernCart screenshots (public/assets/modern-cart), cropped to the part each section is about.
const mcSizes = {
  "general-tab": [1546, 860],
  "general-pro": [948, 682],
  "general-settings": [1592, 600],
  "text-label-fields": [1432, 1080],
  "text-label-empty-fields": [800, 394],
  "floating-icon-card": [1280, 622],
  "styling-colors": [862, 454],
  "styling-width": [862, 520],
  "upgrade-modal": [701, 995],
  "free-vs-pro": [904, 526],
  "cart-empty-panel": [531, 1250],
  "cart-one-panel": [531, 1250],
  "cart-two-panel": [531, 1250],
  "coupon-link-crop": [531, 438],
  "coupon-field-crop": [531, 464],
  "coupon-tag-crop": [531, 447],
  "summary-card-crop": [531, 377],
  "summary-tags-crop": [531, 427],
  "popup-empty": [1162, 1000],
  "popup-suggest": [1162, 1000],
  "popup-items": [1093, 1001],
  "popup-items-tablet-box": [2228, 3280],
  "popup-items-mobile-box": [1200, 2556],
  "slideout-full": [2000, 1250],
  "popup-full": [2000, 1250],
  "live-preview": [2000, 1157],
  "custom-icon-card": [1760, 2060],
  "icon-preview-card": [1720, 2176],
} satisfies Record<string, [number, number]>;

type McShot = keyof typeof mcSizes;

// Bumped whenever the ModernCart screenshots are replaced, so browsers fetch the new files instead of cached ones.
const MC_VERSION = "2026-11-20b";

// Full screenshots behind the crops, and each crop's box in pixels (x, y, width, height).
const CART_X = 1469; // left edge of the slide-out cart in storefront screenshots
const mcFull: Partial<Record<McShot, [string, [number, number], [number, number, number, number]]>> = {
  "general-tab": ["full/general", [1546, 2000], [0, 0, 1546, 860]],
  "general-pro": ["full/general", [1546, 2000], [452, 420, 948, 682]],
  "text-label-empty-fields": ["full/text-label", [1313, 2000], [388, 1370, 800, 394]],
  "floating-icon-card": ["full/floating", [2000, 1248], [560, 252, 1280, 622]],
  "styling-colors": ["full/styling", [1371, 2000], [392, 182, 862, 454]],
  "styling-width": ["full/styling", [1371, 2000], [392, 1452, 862, 520]],
  "upgrade-modal": ["full/upgrade-modal", [2000, 1250], [687, 127, 701, 995]],
  "free-vs-pro": ["full/free-vs-pro", [959, 2000], [20, 86, 904, 526]],
  "cart-empty-panel": ["full/cart-empty", [2000, 1250], [CART_X, 0, 531, 1250]],
  "cart-one-panel": ["slideout-full", [2000, 1250], [CART_X, 0, 531, 1250]],
  "cart-two-panel": ["full/cart-two", [2000, 1250], [CART_X, 0, 531, 1250]],
  "coupon-link-crop": ["full/coupon-link", [2000, 1250], [CART_X, 812, 531, 438]],
  "coupon-field-crop": ["full/coupon-field", [2000, 1250], [CART_X, 786, 531, 464]],
  "coupon-tag-crop": ["full/coupon-tag", [2000, 1250], [CART_X, 803, 531, 447]],
  "summary-card-crop": ["full/summary-card", [2000, 1250], [CART_X, 873, 531, 377]],
  "summary-tags-crop": ["full/summary-tags", [2000, 1250], [CART_X, 823, 531, 427]],
  "popup-empty": ["full/popup-empty", [2000, 1250], [419, 125, 1162, 1000]],
  "popup-suggest": ["full/popup-suggest", [2000, 1250], [419, 125, 1162, 1000]],
  "popup-items": ["popup-full", [2000, 1250], [452, 124, 1093, 1001]],
  "popup-items-tablet-box": ["full/popup-tablet", [1536, 2048], [170, 144, 1196, 1760]],
  "popup-items-mobile-box": ["full/popup-mobile", [780, 1690], [40, 100, 700, 1491]],
};

function mcFullShot(name: McShot): FullShot | undefined {
  const entry = mcFull[name];
  if (!entry) return undefined;
  const [file, [w, h], [x, y, cw, ch]] = entry;
  return { src: `/assets/modern-cart/${file}.webp?v=${MC_VERSION}`, size: [w, h], crop: [x / w, y / h, cw / w, ch / h] };
}

function mc(name: McShot, label?: string): MediaFrame {
  return { src: `/assets/modern-cart/${name}.webp?v=${MC_VERSION}`, size: mcSizes[name], label, full: mcFullShot(name) };
}

const mcShot = (alt: string, name: McShot): MediaItem => ({ caption: "", alt, ...mc(name) });
const mcRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row });

const modernCartDecisions: DecisionItem[] = [
  {
    title: "Why I wanted free users to see Pro features, not lose them",
    hook: "When ModernCart split into Free and Pro, features free users relied on moved behind a paywall. What would they see next time they opened settings?",
    before: [
      "The PM shared the list of which features stayed Free and which moved to Pro. Nothing was decided yet about how Pro features would appear inside the free dashboard.",
    ],
    turningIntro: "There were two ways to handle it.",
    options: [
      {
        title: "Hide Pro features completely",
        body: "The free dashboard stays clean and simple. But a store owner who used a feature last week would open their settings and find it gone, with no explanation.",
        chosen: true,
        badge: "Team's choice",
      },
      {
        title: "Show them locked, with a PRO badge and upgrade note",
        body: "The store owner can see what moved and what Pro adds, without being blocked or pushed. The trade-off is a slightly busier screen.",
        dropped: "The team chose a cleaner free dashboard, so Pro features stay hidden for now.",
        badge: "My proposal",
      },
    ],
    reasoning: [
      "I proposed showing them, as an option for the PM and leadership to weigh. A feature that quietly disappears feels like something was taken away. A feature that's visible but locked tells people exactly what upgrading gets them.",
    ],
    next: [
      "I designed PRO badges, disabled fields with an inline “Upgrade now” note, an upgrade modal, and a Free vs Pro tab comparing every feature side by side.",
    ],
    result: [
      "The team chose to keep the free version focused on free features, so Pro features stay out of view for free users, and the live plugin still works this way. Both directions were on the table when that call was made, which is what I set out to do.",
      "It reinforced how I approach this kind of work. I give decision makers clear options with the reasoning behind each, knowing the right answer depends on how the business wants to position its product.",
    ],
    media: [
      { ...mcShot("My proposal for General: a PRO badge and an inline “Upgrade now” note on each locked setting.", "general-pro"), status: "dropped" },
      mcShot("The upgrade modal, opened from a locked setting.", "upgrade-modal"),
      mcShot("The Free vs Pro tab, comparing every feature.", "free-vs-pro"),
    ],
  },
  {
    title: "Why I added product suggestions to the cart to keep shoppers browsing",
    hook: "A shopper opens the cart before adding anything. In ModernCart, all they found was an “empty cart” message.",
    before: [
      "There was no next step from that message. Once items were added, the cart was just a list of what the shopper had picked.",
    ],
    turningIntro: "There were two ways to go.",
    options: [
      {
        title: "Keep the cart as a plain list",
        body: "Simple, nothing to distract from checkout.",
        dropped: "An empty cart leads nowhere, and a full cart misses the moment when the shopper is most ready to buy.",
      },
      {
        title: "Let the cart suggest products",
        body: "Shoppers who open the cart are still in shopping mode, so a suggestion lets them keep going without leaving. The risk is clutter that pulls attention away from checking out.",
        chosen: true,
      },
    ],
    reasoning: [
      "I chose to suggest products, for two reasons. For the business, every suggestion is a chance at a bigger order. For the shopper, a suggestion turns an empty screen into something to explore. They can tap it to see the product in detail, or add it straight from the cart.",
      "The idea came from looking at competitors. [FunnelKit Cart](https://funnelkit.com/woocommerce-cart/), one of the plugins I reviewed, already suggests products inside its side cart. I kept the suggestions small so they never take over the cart.",
    ],
    next: [],
    nextList: [
      "**Empty cart:** “Your Cart Is Empty, Let's Fix That,” a featured product to add in one tap, and a Shop Now button.",
      "**Cart with items:** a small “You might also like” carousel below the items, showing one or two products as a style owners can pick.",
    ],
    result: [
      "The PM and the team agreed straight away, and both shipped. I carried the idea through the rest of the product. The popup cart uses the same suggestions, and store owners can rewrite the suggestion titles from the Text Label tab.",
      "Whether it's empty or full, the cart now always gives the shopper something to explore.",
    ],
    media: [
      mcRow(
        "From an empty panel to something to explore.",
        mc("popup-empty", "Empty, no suggestion"),
        mc("cart-empty-panel", "Empty, with a suggestion"),
        mc("cart-two-panel", "Full, with the carousel"),
      ),
    ],
  },
  {
    title: "Why I proposed a popup cart for stores that want the cart front and center",
    hook: "ModernCart opened one way, with a panel sliding in from the side. Not every store wants its cart at the edge.",
    before: [
      "Every store got the same slide-out panel, whatever it sold and however its pages were laid out.",
    ],
    turningIntro: "Exploring new cart styles, I weighed two directions.",
    options: [
      {
        title: "Keep only the slide-out",
        body: "The shopper still sees the page behind it, so it feels light. But it's easy to glance past.",
      },
      {
        title: "Add a popup that opens in the center of the page",
        body: "It gets the shopper's full attention. The trade-off is that it covers the page while it's open.",
        chosen: true,
        badge: "Added alongside",
      },
    ],
    reasoning: [
      "Neither one is right for every store, so I proposed offering both and letting the store owner choose.",
      "Centered popup carts were already a familiar pattern in WooCommerce (for example, [WooCommerce Fast Cart](https://barn2.com/woocommerce-cart/) offers a lightbox cart in the middle of the screen), so store owners would recognize it.",
    ],
    next: [
      "I designed the full popup set, empty, empty with suggestions, and with items and suggestions in two item styles, each for desktop, tablet and mobile. On smaller screens the carousel drops from two products to one so the cards stay readable.",
    ],
    result: [
      "It shipped as a Cart Type setting (Slide-out or Popup), and the plugin's WordPress.org listing now names both cart types in its title.",
    ],
    media: [
      mcRow(
        "The popup cart on desktop, tablet and mobile. On small screens the carousel drops to one product.",
        mc("popup-items", "Desktop"),
        mc("popup-items-tablet-box", "Tablet"),
        mc("popup-items-mobile-box", "Mobile"),
      ),
    ],
  },
  {
    title: "Why every style setting got a way back to its default",
    hook: "Styling is where store owners make the cart match their store. If they pick a color and don't like it, how do they get back?",
    before: [
      "Owners hesitate to restyle the cart when they're unsure they can undo it. A color picked by mistake, or a width typed without knowing whether it meant pixels or percent, could leave the cart looking wrong.",
    ],
    turningIntro: "It came down to two approaches.",
    options: [
      {
        title: "Plain fields, like most settings pages",
        body: "Fewer things on screen. But once a value changes, the original is gone, and a bare number doesn't say what it measures.",
        dropped: "Owners would be left guessing, and many would leave Styling alone.",
      },
      {
        title: "A way back on every setting",
        body: "A reset beside each color, the default written under each number and the unit inside the field. A little more on screen, but every change can be undone.",
        chosen: true,
      },
    ],
    reasoning: [
      "It's a basic detail, but an easy way back makes bold changes feel safe. An owner who knows one click restores the default is more likely to try a new color at all.",
      "I also grouped the tab into four areas, Colors, Icon Style, Width and Miscellaneous, so owners find a setting by what it changes.",
    ],
    next: [
      "Every color got a reset icon. Every number field shows its default below it, like “Default width: 450px”, with its unit (px, % or ms) inside the field. Fitting the unit in took a small change to ForceUI's input, explained in the Design System section.",
    ],
    result: [
      "It shipped with the Styling tab. Owners can try any color or width knowing the default is one click away.",
    ],
    media: [
      mcRow(
        "Reset buttons on colors, and defaults and units on number fields.",
        mc("styling-colors", "Reset on every color"),
        mc("styling-width", "Defaults and units"),
      ),
    ],
  },
];

const cartAbandonment: CaseStudy = {
  slug: "cart-abandonment-recovery",
  brand: "#F06434",
  cardTitle: "Cart Abandonment Recovery",
  cardSummary:
    "An admin that finally shows store owners the sales the plugin wins back, with a visual dashboard and detailed reports.",
  proof: "Redesigned end to end for a plugin with 300K+ active installs",
  tone: "peach",
  image: "/assets/cart-abandonment.webp?v=2026-11-17",
  imageClass: "project-image--cart",
  browserUrl: "leafandloom.com/wp-admin · Cart Abandonment Recovery",
  headline: "Redesigning a cart recovery plugin that won back sales its 300K+ stores couldn't see",
  summary:
    "Cart Abandonment Recovery tracks shoppers who leave their cart, sends timed follow-up emails and shows store owners what came back. I redesigned the whole admin on ForceUI and designed its new features, a visual dashboard, detailed reports, new recovery channels and an email capture popup.",
  lead: [
    "As the only designer, working with a PM and developers, I took the plugin from three plain tabs to a full admin. The challenge was rebuilding something people already used every day, while making room for features it had never had. The toughest question was how to ask shoppers for an email without turning Add to Cart into a login wall.",
    "Today, Cart Abandonment Recovery has 300K+ active installs ([CartFlows](https://cartflows.com/cart-abandonment), [WP Hive](https://wphive.com/plugins/woo-cart-abandonment-recovery)).",
  ],
  stats: [
    { value: "300K+", label: "Active installs" },
    { value: "2 months", label: "May to June 2025" },
    { value: "Designer", label: "With a PM and developers" },
    { value: "4.8 / 5", label: "[Rated on WordPress.org](https://wordpress.org/plugins/woo-cart-abandonment-recovery/)" },
  ],
  meta: [],
  hero: {
    caption: "The new Dashboard, with the six stat cards and the revenue comparison chart.",
    src: "/assets/cart-abandonment.webp?v=2026-11-17",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "A recovery plugin that couldn't show what it recovered",
      story: [
        {
          label: "The user problem",
          text: "Owners saw six totals on one page, with no chart to tell them whether recovery was improving or which emails brought shoppers back. Finding one cart meant scrolling a table with no search, and none of it could be exported.",
        },
        {
          label: "The business problem",
          text: "The admin still looked like a plain WordPress settings page, while competing recovery plugins offered dashboards and reports. For Brainstorm Force, a plugin that hid its own results was harder to keep installed and gave owners no reason to pay for Pro.",
        },
        {
          label: "Why it was worth solving",
          text: "Every cart that isn't recovered is a sale lost after the shopper had already picked what to buy. When owners can't see which emails work, they leave the defaults on and stop checking, so more of those sales slip away. Once recovered revenue is in view, the plugin proves its own value, and that number sells Pro better than any upgrade banner.",
        },
      ],
      media: caShot("The old Report page, with six number cards and a plain table.", "old-report"),
      mapping: [
        ["One page mixed the dashboard and the report", "Show what recovery earns the moment owners open the plugin", "Existing users knew the old plugin"],
        ["Reports and email results were hard to track or export", "Prove which emails bring sales back, in reports owners can search and export", "No access to store owners for testing"],
        ["One long settings page, and no room for new features", "Give owners a reason to upgrade, with Pro features where they add value", "Feature list agreed up front"],
        ["The UI didn't follow the design system", "Keep the free plugin competitive with an admin as polished as its rivals", "Stay inside ForceUI"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How a forgotten checkout turns into a recovered sale",
      story: [
        {
          text: [
            "**Karthik** runs Leaf & Loom, a home decor store on WooCommerce. **Rohan** is shopping there for a lamp.",
            "Karthik sets up his follow-up emails, then checks the dashboard to see what's at risk, what came back and which emails work.",
            "Rohan leaves at checkout. Thirty minutes later Karthik's email brings him back, and he finishes the order.",
          ],
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Cart Abandonment Recovery walkthrough: Karthik sets up his store's recovery, then Rohan leaves and comes back.",
        src: "/assets/videos/cart-abandonment-walkthrough.mp4?v=2026-12-15",
        poster: "/assets/videos/cart-abandonment-walkthrough.webp?v=2026-12-12e",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "From six numbers to a dashboard, reports and new channels",
      items: [
        {
          area: "Emails",
          title: "Emails that show which ones bring shoppers back",
          noticed: "Store owners couldn't tell which emails brought shoppers back, and editing one meant a long WordPress form on its own page.",
          did: "Put sent count, open, click, conversion and unsubscribe rates beside each template. Editing moved into a drawer beside the list, with subject, body, timing, coupon, test email and a simple rule builder.",
          why: "Owners can spot the template doing most of the work and tune the rest without losing their place.",
          before: "Name, subject and timing, edited on a separate page.",
          after: "Results beside every template, edited in a drawer.",
          media: { ...caRow("The old Follow-Up Emails list vs the new list with sent, open, click, conversion and unsubscribe rates.", ca("old-email-list", "Before"), ca("email-list", "After")), caption: "" },
          highlights: ["Sent count", "Open and click rates", "Edit drawer", "Rule engine"],
        },
        {
          area: "Reports",
          title: "Reports to search, filter and export abandoned carts",
          noticed: "The old cart table had bulk actions and little else.",
          did: "Gave the Email Report search, a status filter, a date picker, Export, a country column, colored chips and row actions. A new Product Report shows which items are abandoned and won back most.",
          why: "Owners can find any cart and take the numbers wherever they need them.",
          before: "A cart table with bulk actions and little else.",
          after: "Find, filter and export anything.",
          media: caShot("The Follow Up Reports table with search, the status filter open, a date picker and Export.", "email-report"),
          highlights: ["Search", "Status filter", "Export", "Status chips", "Row actions", "New Product Report"],
        },
        {
          area: "Settings",
          title: "Settings in six groups, each explained in one line",
          noticed: "Settings sat on one endless page, full of role and status checkbox columns.",
          did: "Added a left sub-menu with six groups, turned tracking into a toggle and checkboxes into multi-select chips, and gave each setting a card with a one-line explanation. Admin alerts, Recovery Report emails and GDPR are new.",
          why: "Small groups and plain explanations make a big settings area feel light.",
          before: "One long page of checkbox columns.",
          after: "Six groups, one card per setting.",
          media: caShot("General settings, with a sub-menu by topic, one card per setting and a save confirmation.", "settings-general"),
          highlights: ["Six setting groups", "Chip multi-selects", "One card per setting", "Save confirmation", "New GDPR settings"],
        },
        {
          area: "Integrations",
          title: "SMS, WhatsApp and webhooks to reach beyond email",
          noticed: "Email was the only channel, yet not every shopper reads their inbox.",
          did: "Added Integrations with Webhook, SMS, WhatsApp and OttoKit, each on its own page with an enable toggle.",
          why: "Owners can follow up wherever their shoppers actually reply.",
          before: "Email was the only channel.",
          after: "Four new channels, each with its own page.",
          media: { ...caRow("The Webhook page with its sub-menu, and the OttoKit page.", ca("integrations-webhook", "Webhook"), ca("integrations-ottokit", "OttoKit")), caption: "" },
          highlights: ["Webhook", "SMS", "WhatsApp", "OttoKit"],
        },
        {
          area: "Pro",
          title: "Pro features shown across five areas of the plugin",
          noticed: "Free users needed to see what Pro adds without losing anything they use.",
          did: "Designed how Pro appears across five areas. Where hiding a Pro feature would leave a hole in the layout, like a Dashboard card or a table column, it stays in place with a PRO badge. Where nothing would break, it stays hidden. All of it shipped, including a Pro card where the Product Report sits on the Dashboard and PRO badges with blurred numbers beside email templates.",
          why: "Showing the upgrade beside the feature sells it without blocking anyone.",
          after: "Pro in view, never in the way.",
          media: { ...caRow("The free Dashboard's Pro card and the Follow Up Emails list with blurred Pro columns.", ca("pro-dashboard", "Dashboard"), ca("pro-emails", "Follow Up Emails")), caption: "" },
          highlights: ["Dashboard", "Follow Up Emails", "Product Report", "Integrations", "Settings"],
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "A dropdown, a full page, a fixed chart and a skippable popup",
      items: cartAbandonmentDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, a system I helped create",
      intro:
        "Cart Abandonment Recovery sits in the CartFlows family, next to ModernCart. Rebuilding it on ForceUI, Brainstorm Force's shared design system, means a store owner moving between these plugins finds the same layout, the same controls and the same behavior.",
      highlight: {
        title: "My first design system",
        body: "ForceUI is the first design system I helped build. I worked on its atoms and molecules with the other designers and designed several of those components myself. Every screen in Cart Abandonment Recovery is made from them.",
      },
      story: [
        {
          label: "Why ForceUI existed",
          text: "When I joined Brainstorm Force, each plugin had its own design system, so every product looked and behaved a little differently. The team decided to bring them together into one shared system, ForceUI. It lives in Figma and as React code, so designers and developers work from the same components.",
        },
        {
          label: "My part in creating it",
          text: [
            "I worked with the other designers on the atoms and molecules, while they built the larger patterns and templates. Together they make the four levels below.",
            "One rule kept Figma and code in sync. Nobody changed a component on their own. If something needed to change, it went through a ticket, so the two never drifted apart. The developers also kept a React Storybook of every component, which I used as a reference for how and where each one should be used.",
          ],
        },
      ],
      levels: [
        {
          title: "Atoms",
          body: "The smallest pieces, like buttons, toggles, badges, inputs and dropdowns. In Cart Abandonment Recovery they are the status chips, the toggles on each setting and the buttons.",
        },
        {
          title: "Molecules",
          body: "Atoms combined into a reusable unit, like a toggle with its label and description, or the date picker on the dashboard.",
        },
        {
          title: "Patterns",
          body: "Larger sections that repeat across products, like the top bar, side drawers, tables and cards. The product navigation, the email drawer and the report tables come from here.",
        },
        {
          title: "Templates",
          body: "Full page layouts. The dashboard and the Settings pages follow ForceUI's admin templates, with product navigation on top and cards of content below.",
        },
      ],
      levelsMedia: {
        caption: "",
        alt: "Pages from the ForceUI library in Figma, from atoms to molecules.",
        row: [
          { src: "/assets/modern-cart/forceui/buttons.webp?v=2026-11-20", size: [440, 625], label: "Atoms: Buttons", full: { src: "/assets/modern-cart/forceui/full-buttons.webp?v=2026-11-20", size: [1432, 1008], crop: [0.317, 0.0744, 0.3073, 0.62] } },
          { src: "/assets/modern-cart/forceui/input.webp?v=2026-11-20", size: [432, 414], label: "Atoms: Input Base", full: { src: "/assets/modern-cart/forceui/full-input.webp?v=2026-11-20", size: [1425, 999], crop: [0.4477, 0.0511, 0.3032, 0.4144] } },
          { src: "/assets/modern-cart/forceui/date-picker.webp?v=2026-11-20", size: [705, 626], label: "Molecules: Date Picker", full: { src: "/assets/modern-cart/forceui/full-date-picker.webp?v=2026-11-20", size: [1430, 900], crop: [0.0636, 0.1133, 0.493, 0.6956] } },
        ],
      },
      patterns: [
        {
          title: "Top navigation",
          body: "The same product bar as other Brainstorm Force plugins, with the version, help and announcements on the right.",
        },
        {
          title: "Left sub-menus",
          body: "Inside Integrations and Settings, so each channel and each group of settings gets its own page without crowding the top bar.",
        },
        {
          title: "Side drawers",
          body: "Follow-up emails and popup settings open beside their list, so store owners never lose their place.",
        },
        {
          title: "Status chips",
          body: "One table style across reports, logs and templates, with colored chips for Abandoned, Successful, Failed and Normal.",
        },
        {
          title: "Setting cards",
          body: "Every setting sits in its own card with a one-line explanation, replacing the old grey notes under each field.",
        },
        { title: "Chip multi-selects", body: "Replacing long columns of checkboxes for roles and order statuses." },
      ],
      tokens: [
        { sample: "type", label: "Type", value: "Figtree, four weights" },
        { sample: "color", label: "Accent", value: "Flamingo, CartFlows' orange" },
        { sample: "icons", label: "Icons", value: "Lucide plus a WordPress set" },
      ],
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "Planned up front, designed in phases",
      steps: [
        {
          label: "Research",
          title: "Learning from other recovery plugins before designing",
          body: "Before any design, the team researched what the plugin was missing, and I was part of it. We studied competing recovery plugins, including YITH Recover Abandoned Cart and VillaTheme, and collected their screens on a References board in Figma.",
          media: caShot("Where the plugin started, the old's email editor in a long WordPress form.", "old-editor"),
        },
        {
          label: "Feature list",
          title: "Agreeing on a feature list with the PM and developers",
          body: "Every idea from the research went into a shared sheet, and the team decided what made the cut. That list became my brief, agreed up front with the PM and developers.",
          media: { ...caRow("Two features that made the list, new recovery channels and the email capture popup.", ca("integrations-webhook", "New channels"), ca("popups-list", "Email capture popup")), caption: "" },
        },
        {
          label: "Full design",
          title: "Designing the whole admin before any build started",
          body: "I designed the whole admin before any build started, so every page shared one navigation, one layout and one set of ForceUI patterns. Then the team split the work into two phases.",
          media: caShot("The Dashboard, designed with the rest of the admin before the build began.", "dashboard-overview"),
        },
        {
          label: "Phase 1",
          title: "Shipping the dashboard, emails, reports and settings",
          body: "The core admin came first, with Dashboard, Follow Up Emails with the rule engine and coupons, Reports, Integrations and Settings.",
          points: ["Dashboard", "Follow Up Emails", "Reports", "Integrations", "Settings"],
          media: { ...caRow("Phase 1 screens, the Follow Up Reports table and General settings.", ca("email-report-top", "Reports"), ca("settings-general", "Settings")), caption: "" },
        },
        {
          label: "Phase 2",
          title: "Popup templates, and why they moved to Spectra",
          body: "I first designed popup editing inside the plugin itself, as a drawer with a live preview, text, colors and the “No thanks” option. In discussion, the team decided to open popups in Spectra, Brainstorm Force's page builder, where store owners can customize every detail visually. The plugin keeps the popup's settings, rules and coupons.",
          details: [
            "It wasn't a choice I disagreed with, just one I didn't expect. Spectra already does visual editing well, and reusing it lets the two plugins work together.",
          ],
          media: {
            ...caRow("My in-plugin popup editor beside the Spectra editor that shipped.", ca("popup-in-plugin", "My first version, in the plugin"), ca("spectra-editor", "Shipped, in Spectra")),
            caption: "",
          },
        },
      ],
      notes: [
        {
          title: "Decisions made with the PM and developers",
          body: "Most decisions came out of discussions with the PM and developers, like the Reports dropdown and the full-page Email Logs. I shared versions, we talked through the trade-offs, and I updated the designs. The feedback on the finished work was positive.",
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What the new dashboard makes possible next",
      intro: "Every planned feature shipped, so these are directions I'd explore next, based on what the design now makes visible.",
      tag: "Next",
      items: [
        {
          title: "Guide the popup decision",
          body: "The popup already counts “No thanks” clicks. Showing how many of those shoppers still bought would tell store owners whether a mandatory email is worth it.",
        },
        {
          title: "Compare recovery by channel",
          body: "With email, SMS and WhatsApp all available, store owners will want to know which channel brings shoppers back. A dashboard view that splits recovered revenue by channel would answer that.",
        },
        {
          title: "Test with store owners",
          body: "There was no usability testing on this project. I'd start with the dashboard and the rule engine, the two places where store owners make the most decisions.",
        },
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What redesigning a plugin people already rely on taught me",
      items: [
        {
          title: "Let the content choose the pattern.",
          body: "Consistency matters, but a detailed report and a quick edit need different homes. Email Logs taught me to ask which one I'm designing before reaching for a familiar pattern.",
        },
        {
          title: "Reuse what the company already does well.",
          body: "Opening popups in Spectra instead of rebuilding an editor was faster to build and better for store owners.",
        },
        {
          title: "Balance the store's goal with the shopper's patience.",
          body: "The optional email field came from asking how a shopper would feel seeing the same popup again and again.",
        },
        {
          title: "A visible gap beats a clever interaction.",
          body: "The dashboard chart works because it always shows what was at risk and what came back.",
        },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From a settings page to a recovery dashboard",
      intro: "Cart Abandonment Recovery started as three plain tabs that showed six numbers. It became a full admin with a visual dashboard, searchable and exportable reports, detailed email logs, new recovery channels, and an email capture popup for Pro. The designs shipped, and today the plugin has 300K+ active installs.",
      before: "Three plain tabs, six numbers with no chart, and no way to search or export a report",
      beforeStat: { value: "3 tabs", label: "Report, Follow-Up Emails, Settings" },
      after: "A dashboard, reports, logs, new channels and a Pro popup",
      stat: { value: "5", label: "New areas shipped, on top of the redesign" },
    },
  ],
};

const modernCart: CaseStudy = {
  slug: "modern-cart",
  brand: "#F06434",
  cardTitle: "ModernCart, a side cart",
  cardSummary:
    "A side cart that keeps shoppers browsing instead of leaving the page, and suggests products they are likely to add.",
  proof: "60K+ active installs, launch-ready in one week",
  tone: "peach",
  image: "/assets/modern-cart.webp?v=2026-11-17c",
  imageClass: "project-image--modern",
  browserUrl: "dnk-store.com/wp-admin · ModernCart",
  headline: "Taking a side cart built without a designer from unreleased to launch in one week, then to Pro",
  summary:
    "ModernCart adds a side cart to WooCommerce stores, so shoppers can see and change their order from any page without leaving it. The features worked, but nobody had designed them around the owners who set it up or the people buying with it.",
  lead: [
    "As the only designer, working with a PM and developers, I made it launch-ready in that week. Then I designed what came next, a dashboard organized around what store owners actually do and a cart that offers products when it would otherwise sit empty.",
    "The challenge was doing both on a product that was already built, inside a design system the team was still building. The hardest call came later, when ModernCart split into Free and Pro and features existing users relied on were about to vanish.",
  ],
  stats: [
    { value: "60K+", label: "Active installs" },
    { value: "3 months", label: "April to June 2025" },
    { value: "4.9 / 5", label: "[Rated on WordPress.org](https://wordpress.org/plugins/modern-cart/)" },
    { value: "Designer", label: "With a PM and developers" },
  ],
  meta: [],
  hero: {
    caption: "The ModernCart dashboard, clicking through each settings tab and the Free vs Pro page.",
    src: "/assets/videos/modern-cart-tour.mp4?v=2026-11-28",
    poster: "/assets/videos/modern-cart-tour.jpg?v=2026-11-21",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "Built, but not ready for the people using it",
      intro:
        "With launch a week away, the cart had to work for two groups at once, the store owners setting it up and the shoppers using it.",
      story: [
        {
          label: "The user problem",
          text: "Store owners had to hunt through scattered tabs, with options like the floating cart buried in General. Shoppers who opened an empty cart found one line of text and nowhere to go, and a full cart was only a list with no reason to keep browsing.",
        },
        {
          label: "The business problem",
          text: "WooCommerce's default cart sends shoppers to a separate page right when they are about to buy. Side cart plugins fix this by opening the cart where shoppers already are, and competitors were already selling them. Brainstorm Force wanted ModernCart in that market as part of the CartFlows family.",
        },
        {
          label: "Why it was worth solving",
          text: "A cart owners can't set up stays on its defaults or never gets switched on, and every empty cart that shows nothing is a missed chance at one more item. Against side carts already on the market, a setup owners could finish in minutes was also what would win installs and good reviews.",
        },
      ],
      mapping: [
        ["Scattered settings, with options like the floating cart buried in General", "Installs and good reviews, from a setup owners finish without help", "Build on the existing developer build"],
        ["An empty cart with one line of text and no next step", "Turn an empty cart into a first sale", "No access to owners or shoppers"],
        ["A full cart that was only a list", "More checkouts and bigger orders, with suggestions below the items", "ForceUI components unchanged"],
        ["Spacing, type and colors off the design system", "Launch on time with a cart that looks finished", "One week to launch"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How shoppers end up adding more without searching again",
      story: [
        {
          text: [
            "**Vikram** runs DNK, a clothing and footwear store on WooCommerce. **Arjun** is shopping there for new shoes.",
            "Vikram sets up the cart one tab at a time, from the empty cart message to the colors.",
            "Arjun adds a pair of shoes and the cart slides in on the same page. It suggests a match and takes him to checkout in one tap.",
          ],
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "ModernCart walkthrough: Vikram sets up his store's cart, then Arjun shops with it.",
        src: "/assets/videos/modern-cart-walkthrough.mp4?v=2026-12-15",
        poster: "/assets/videos/modern-cart-walkthrough.webp?v=2026-12-12e",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "From scattered settings to a cart that suggests",
      items: [
        {
          title: "Five tabs, each with one job for the store owner",
          noticed: "Store owners had to hunt across tabs for basic settings.",
          did: "Split the dashboard into five tabs with one job each, My Account, General, Text Label, Floating Cart Icon and Styling.",
          why: "When every tab has a single purpose, owners know where to look before they click.",
          before: "Settings scattered across tabs.",
          after: "Five tabs, one job each.",
          media: { caption: "", alt: "The dashboard tabs one after another, My Account, General, Text Label, Floating Cart Icon and Styling, each scrolled through.", src: "/assets/videos/modern-cart-tabs.mp4?v=2026-11-20c", size: [1546, 964] },
        },
        {
          title: "Every word in the cart editable to match the store",
          noticed: "The wording was fixed, so every cart sounded the same.",
          did: "Made every shopper-facing word editable in Text Label, from the heading to the free shipping line, with each field prefilled.",
          why: "Good defaults mean owners only change what they care about.",
          before: "Fixed wording in every store.",
          after: "Every word editable, defaults filled in.",
          media: mcRow(
            "The Empty Cart fields in Text Label, and the empty cart they write.",
            mc("text-label-empty-fields", "Text Label"),
            mc("cart-empty-panel", "In the cart"),
          ),
        },
        {
          title: "A tab for the floating cart icon, with presets",
          noticed: "The icon shoppers see on every page was buried inside General.",
          did: "Gave it a dedicated tab with position, hide when empty and presets. Custom upload came from my competitor review and shipped later.",
          why: "Settings should be as easy to find as the thing they control is to see.",
          before: "Buried inside General.",
          after: "Its own tab, with custom upload later.",
          media: mcShot("Position, hide when empty, and preset icons in their own tab.", "floating-icon-card"),
        },
        {
          title: "A tidier coupon field and an order summary with savings",
          noticed: "My first collapsible “Got a Discount Code?” row didn't feel like applying anything, as the CEO pointed out in a review. Shoppers also couldn't see what made up their total.",
          did: "Turned the coupon into a link that opens into a field with a button and shows the active code as a removable tag. The summary now lists shipping, tax, subtotal and savings.",
          why: "Shoppers always see which discount is on and what they will pay, so nothing surprises them at checkout.",
          before: "A vague coupon row and no breakdown.",
          after: "Removable code tags and the full total.",
          media: mcRow(
            "A quiet link opens into a field, the code becomes a tag, and the summary shows the full total.",
            mc("coupon-link-crop", "A quiet link"),
            mc("coupon-tag-crop", "Code as a tag"),
            mc("summary-card-crop", "Full summary"),
          ),
        },
      ],
      variants: {
        title: "Styles store owners can choose from",
        intro: "The parts that vary most from store to store got options.",
        items: [
          {
            count: "2",
            name: "Cart types",
            body: "Slide-out keeps the page in view. Popup takes full attention.",
          },
          {
            count: "6",
            name: "Item layouts",
            body: "Where the remove and quantity controls sit.",
          },
          {
            count: "2",
            name: "Order summaries",
            body: "A simple list, or a card with the total in the button.",
          },
          {
            count: "2",
            name: "Coupon styles",
            body: "One code, or several stacked as tags.",
          },
          {
            count: "1 or 2",
            name: "Carousel sizes",
            body: "One or two products, for narrow or wide carts.",
          },
          {
            count: "2",
            name: "Cart footers",
            body: "View Cart and Checkout, or Checkout only.",
          },
        ],
      },
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "Locked or hidden, plain or suggestive, side or center, bare or resettable",
      items: modernCartDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, from atoms to templates",
      intro:
        "Every screen in ModernCart, the dashboard and the shopper's cart, starts from ForceUI components, restyled in the cart to suit the storefront, so nothing was drawn from scratch. In launch week that meant swapping the old screens for ForceUI parts rather than redesigning them.",
      story: [
        {
          label: "Four levels, all used in ModernCart",
          text: "ForceUI is built in layers, from the smallest pieces up to full page layouts. ModernCart uses every level.",
        },
      ],
      levels: [
        {
          title: "Atoms",
          body: "The smallest pieces, like buttons, toggles, badges, inputs and dropdowns. In ModernCart they are the toggles on each setting, the Upgrade buttons and the badges.",
        },
        {
          title: "Molecules",
          body: "Atoms combined into a reusable unit, like a toggle with its label and description. Every settings row in the dashboard is one of these.",
        },
        {
          title: "Patterns",
          body: "Larger sections that repeat across products, like the top bar, the sidebar, modals and cards. ModernCart's top navigation, left menu and upgrade modal come from here.",
        },
        {
          title: "Templates",
          body: "Full page layouts. ForceUI's Admin Settings template is the shape of the ModernCart dashboard, with product navigation on top, a sidebar and cards of settings.",
        },
      ],
      levelsMedia: {
        caption: "",
        alt: "Pages from the ForceUI library in Figma, from atoms to molecules.",
        row: [
          { src: "/assets/modern-cart/forceui/buttons.webp?v=2026-11-20", size: [440, 625], label: "Atoms: Buttons", full: { src: "/assets/modern-cart/forceui/full-buttons.webp?v=2026-11-20", size: [1432, 1008], crop: [0.317, 0.0744, 0.3073, 0.62] } },
          { src: "/assets/modern-cart/forceui/input.webp?v=2026-11-20", size: [432, 414], label: "Atoms: Input Base", full: { src: "/assets/modern-cart/forceui/full-input.webp?v=2026-11-20", size: [1425, 999], crop: [0.4477, 0.0511, 0.3032, 0.4144] } },
          { src: "/assets/modern-cart/forceui/date-picker.webp?v=2026-11-20", size: [705, 626], label: "Molecules: Date Picker", full: { src: "/assets/modern-cart/forceui/full-date-picker.webp?v=2026-11-20", size: [1430, 900], crop: [0.0636, 0.1133, 0.493, 0.6956] } },
        ],
      },
      tokens: [
        { sample: "type", label: "Type", value: "Figtree, four weights" },
        { sample: "color", label: "Accent", value: "Flamingo, CartFlows' orange" },
        { sample: "icons", label: "Icons", value: "Lucide plus a WordPress set" },
      ],
      note: {
        title: "The one rule I bent",
        body: "In Styling, number fields needed their unit (px, % or ms) inside the field, so store owners always know what the number means. ForceUI's input didn't support that, so I broke the component in my design to fit a small unit badge inside it. The team shipped it as plain text instead of a badge, but the unit still sits inside the field.",
      },
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "One week to launch, then making it better",
      steps: [
        {
          label: "Week 1",
          title: "Making the existing plugin feel finished in a week",
          body: "The PM wanted ModernCart published within a week. There was no time to redesign from scratch, so the goal was to make what existed feel finished.",
          details: [
            "I rebuilt the screens with ForceUI components, then reviewed the developer build with the PM. I logged 20 to 30 issues in a shared Google Sheet, each with a screenshot and a note on spacing, alignment, type, color or responsiveness.",
            "Developers fixed them in parallel while I prepared the assets they needed. The free version went live on schedule.",
          ],
          points: ["Launched on schedule"],
          media: mcShot("The General tab, rebuilt with ForceUI for launch.", "general-tab"),
        },
        {
          label: "After launch",
          title: "Using five competing cart plugins as a store owner",
          body: "With the product live, the question changed from “is it ready?” to “what should it do next?” The company bought licenses for five competing cart plugins. I installed each one on a demo site and used it as a store owner would, comparing settings, features and how much store owners could customize.",
          details: [
            "That review shaped most of what came next, from preset cart icons and custom icon upload to cart position controls, style options for the cart, header and order summary, and product suggestions in the cart.",
          ],
          points: [
            "[Side Cart WooCommerce](https://wordpress.org/plugins/side-cart-woocommerce/)",
            "[FunnelKit Cart](https://funnelkit.com/woocommerce-cart/)",
            "[Mini Cart for WooCommerce](https://wordpress.org/plugins/mini-cart-for-woocommerce/)",
            "[Side Cart & Checkout](https://woocommerce.com/products/side-cart-checkout/)",
            "[Flycart](https://wordpress.org/plugins/woo-fly-cart/)",
          ],
          media: { caption: "", alt: "What each competitor offered, from its listing in 2025, next to ModernCart after the review. Not listed means the listing didn't mention it.", src: "/assets/modern-cart/competitors/table.webp?v=2026-12-08", size: [1910, 802] },
          moreMedia: {
            caption: "",
            alt: "Three of the competitor plugins I reviewed, from their WordPress.org pages.",
            row: [
              { src: "/assets/modern-cart/competitors/funnelkit.webp?v=2026-11-20", size: [1195, 777], label: "FunnelKit Cart: settings beside a live preview" },
              { src: "/assets/modern-cart/competitors/mini-cart.webp?v=2026-11-20", size: [1167, 607], label: "Mini Cart: settings with a live preview" },
              { src: "/assets/modern-cart/competitors/side-cart.webp?v=2026-11-20", size: [867, 912], label: "Side Cart: suggestions in the cart" },
            ],
          },
        },
        {
          label: "Tickets",
          title: "Turning competitor ideas into Jira tickets",
          body: "My competitor review turned into a list of ideas. I shared them with the team, the PM decided the order, and I wrote a Jira ticket for each one with a description and the designs. The Figma file followed the same structure, one section per ticket. These ideas from that list shipped.",
          bullets: [
            "Product suggestions inside the cart, later reused in the popup cart",
            "A popup cart, now a Cart Type setting next to the slide-out",
            "A live cart preview in the dashboard, showing the floating icon and the cart, empty and with items (version 1.0.8)",
            "Cart header styling in the Styling tab (version 1.0.1)",
            "Custom icon upload for the floating cart icon",
            "A clearer coupon field that opens from a link and shows the code as a removable tag",
          ],
          media: mcRow(
            "Ideas from the list as they shipped, product suggestions, the popup cart, the live preview and custom icon upload.",
            mc("cart-two-panel", "Product suggestions"),
            mc("popup-items", "Popup cart"),
            { ...mc("live-preview", "Live preview"), browser: false },
            mc("custom-icon-card", "Custom icon upload"),
          ),
        },
        {
          label: "No wireframes",
          title: "Designing in high fidelity with ForceUI, no wireframes",
          body: "ForceUI already had the pieces I needed, so I worked in high fidelity from the start. Sketching boxes would have meant redrawing components that already existed. The trade-off was less room to explore wild ideas early, which is why the competitor review mattered so much.",
          media: mcRow(
            "A ForceUI component page, and a settings card built from those parts.",
            { src: "/assets/modern-cart/forceui/buttons.webp?v=2026-11-20", size: [440, 625], label: "ForceUI buttons", full: { src: "/assets/modern-cart/forceui/full-buttons.webp?v=2026-11-20", size: [1432, 1008], crop: [0.317, 0.0744, 0.3073, 0.62] } },
            mc("floating-icon-card", "Built from them"),
          ),
        },
        {
          label: "Assumptions",
          title: "What I assumed, and how I would test it next",
          body: "There were no interviews or usability tests, so a few choices rest on assumptions I'd want to test. Shoppers who open the cart are still in shopping mode, store owners want to change the cart's look and words without touching code, and defaults shown next to each setting make owners more willing to experiment.",
          media: mcRow(
            "The three choices those assumptions shaped.",
            mc("cart-one-panel", "Suggestions in the cart"),
            mc("text-label-empty-fields", "Words without code"),
            mc("styling-width", "Defaults beside settings"),
          ),
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "Ideas from my competitor review",
      intro: "These three ideas came out of my competitor review. I suggested them and talked through with the team where each would sit.",
      tag: "Next",
      items: [
        {
          title: "Live preview",
          body: "Owners changed colors and icons without seeing the result in their store. Competitors showed a preview beside the settings, so I recommended one. It shows the cart empty and full ([v1.0.8](https://wordpress.org/plugins/modern-cart/)).",
        },
        {
          title: "Custom icon upload",
          body: "The preset icons cover most stores, but a brand with its own icon style couldn't match it. I proposed letting owners upload their own icon. It now sits in the Floating Cart Icon tab, under the presets.",
        },
        {
          title: "Cart header styling",
          body: "The competitor review showed that stores wanted control over the top of the cart, not just its colors. I suggested header styling as a style option, and it was added to Styling ([v1.0.1](https://wordpress.org/plugins/modern-cart/)).",
        },
      ],
      media: [
        mcRow(
          "How these ideas look in the plugin today.",
          { ...mc("live-preview", "Live preview"), browser: false },
          mc("custom-icon-card", "Custom icon upload"),
          mc("icon-preview-card", "Icon preview"),
        ),
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What a one-week launch taught me",
      items: [
        {
          title: "A deadline decides what “done” means.",
          body: "In week one, clear, screenshot-backed feedback mattered as much as the design itself.",
        },
        {
          title: "Bring options, not verdicts.",
          body: "Laying out choices with their trade-offs makes ideas easier to discuss, whichever way the decision goes.",
        },
        {
          title: "Know the system's rules well.",
          body: "It's what tells you when bending one is worth it, and when a simpler version is good enough.",
        },
        {
          title: "Competitors show what exists, not what people need.",
          body: "Next time I'd pair a competitor review with even a few conversations with store owners.",
        },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From an unreleased build to a cart that keeps shoppers going",
      intro: "ModernCart started as a working build that nobody had designed for. In one week it was ready to publish, and in the weeks after it gained a dashboard organized around tasks, a cart that suggests products, and a second cart type.",
      before: "A working build nobody had designed for, with scattered settings, an empty cart that led nowhere and screens off the design system",
      beforeStat: { value: "0", label: "Stores, still unreleased" },
      after: "A task-based dashboard, a cart that suggests, and a second cart type",
      stat: { value: "60K+", label: "Active installs today" },
    },
  ],
};

// Built from the "Social Feed Case Study" doc. The brand and people in the walkthrough are made up.
const SF_VERSION = "2026-12-11b";

const sfSizes = {
  "a-comment": [750, 1627],
  "a-feed": [750, 1627],
  "a-post": [750, 1627],
  "ac-except": [1920, 1428],
  "ac-v1": [1920, 1974],
  "ac-v2": [1920, 1428],
  "ac-v11": [1920, 1428],
  "ac-v20": [1920, 1428],
  "c-v1": [750, 1626],
  competitors: [1910, 692],
  "ac-only": [1920, 1428],
  banner: [1920, 1280],
  "d-builder": [1920, 1428],
  "d-empty": [1920, 1511],
  "d-error": [1920, 1545],
  "d-header": [1920, 1428],
  "d-shorts": [1920, 1428],
  "d-tab": [1920, 1428],
  "d-table": [1920, 1428],
  "d-grid": [1920, 1428],
  "d-import": [1920, 1428],
  "d-link": [1920, 1428],
  "d-linked": [1920, 1428],
  "d-loading": [1920, 1545],
  "d-newpost": [1920, 1527],
  "d-reports": [1920, 1428],
  "d-single": [1920, 1428],
  "m-multi": [1920, 1428],
  "m-v1": [1920, 1428],
  "m-v2": [1920, 1428],
  "m-reported": [1920, 1428],
  "m-review": [1920, 1428],
  "m-reviewed": [1920, 1428],
  "m-settings": [1920, 1428],
  "o-pdp": [750, 1626],
  "o-sheet": [750, 1627],
  "o-swipe": [750, 1627],
  "p-caption": [750, 1624],
  "p-comments": [750, 1626],
  "p-delete": [750, 1626],
  "p-empty": [750, 1626],
  "p-feed-paused": [750, 1624],
  "p-feed": [750, 1624],
  "p-highlight": [750, 1624],
  "p-own": [750, 1626],
  "p-replies": [750, 1626],
  "p-report": [750, 1626],
  "p-report2": [750, 1626],
  "pdp-feed": [750, 1626],
  "pdp-post": [750, 1626],
  polls: [2000, 1745],
  qa: [2600, 1049],
  "u-caption": [750, 1626],
  "u-edit": [750, 1627],
  "u-large": [750, 1626],
  "u-multi": [750, 1626],
  "u-picker": [750, 1626],
  "u-posted": [750, 1627],
  "u-preview": [750, 1626],
  "u-rejected": [750, 1626],
  "u-review": [750, 1626],
  "u-search": [750, 1626],
  "u-unsupported": [750, 1626],
  "u-v1": [750, 1626],
} as const;

type SfShot = keyof typeof sfSizes;

const sfIsPhone = (size: readonly [number, number]) => size[1] > size[0] * 1.6;
const sf = (name: SfShot, label?: string, status?: MediaFrame["status"]): MediaFrame => ({ src: `/assets/superfans/${name}.webp?v=${SF_VERSION}`, size: [...sfSizes[name]] as [number, number], label, status });
const sfShot = (caption: string, name: SfShot): MediaItem => ({ caption, alt: caption, src: sf(name).src, size: sf(name).size, phone: sfIsPhone(sfSizes[name]) });
const sfRow = (caption: string, ...row: MediaFrame[]): MediaItem => ({ caption, alt: caption, row, phone: row.every((f) => sfIsPhone(f.size)) });
// Same row, with the description kept only as alt text and no caption under the images.
const sfRowBare = (alt: string, ...row: MediaFrame[]): MediaItem => ({ ...sfRow(alt, ...row), caption: "" });

const superfansDecisions: DecisionItem[] = [
  {
    title: "Why the dashboard went visual, not a builder or a table",
    hook: "A feed of short videos is about what you see. My first two dashboard layouts made merchants read instead.",
    before: [
      "The Superfans dashboard already had a familiar pattern from the app builder, a side panel of blocks with a properties panel for editing. The obvious start was to reuse it for Social Feed.",
    ],
    turningIntro: "I tried two directions before landing on a third.",
    options: [
      {
        title: "Reuse the builder layout",
        body: "Consistent with the rest of the dashboard, so merchants would feel at home.",
        dropped: "It was built for arranging blocks, not browsing and managing a stream of videos.",
      },
      {
        title: "A table of posts",
        body: "A clear list with rows for each post.",
        dropped: "Video content looked flat in rows, and it didn't suit how merchants think about their feed.",
      },
      {
        title: "A visual layout inspired by short video apps",
        body: "One post at a time in a phone preview, with its details or comments beside it, plus a grid of thumbnails to scan. Less like the rest of the dashboard, but it matched the content.",
        chosen: true,
      },
    ],
    reasoning: [
      "I dropped the first two and went with the visual layout. Consistency is a good default, but here the content type had to decide the layout.",
    ],
    next: [
      "I designed the grid view and the single post view, and recorded the change in the version log as “Removed tabular layout to make it more visual. Added grid view and single view.”",
    ],
    result: [
      "The single post view and the grid became the base for everything that followed in the dashboard, from comments to Instagram import.",
    ],
    media: [
      sfRowBare("The builder layout and the table of posts were dropped. The visual layout shipped, one post in the preview with its details beside it.", sf("d-builder", "Builder layout", "dropped"), sf("d-table", "Table of posts", "dropped"), sf("d-newpost", "Visual layout", "shipped")),
    ],
  },
  {
    title: "Why I made Edit easier to find instead of redesigning the post view",
    hook: "Editing a post was tucked inside a three dot menu above the comments. Merchants needed to see that it was there.",
    before: [
      "Opening a post in the dashboard showed the video with its comments beside it. The only way to edit the post was a three dot menu at the top of the comments panel.",
      "With a long thread of comments next to it, that menu was easy to miss, and nothing told merchants it was where they could change the post. I needed a way to make editing visible without losing the comments.",
    ],
    turningIntro: "I tried a few different styles.",
    options: [
      {
        title: "Tabs for Edit Post and Comments",
        body: "Two tabs above the panel, so editing is always one visible click away.",
        dropped: "It added another layer to a simple screen, and merchants lost sight of the comments while editing.",
      },
      {
        title: "A YouTube Shorts style view",
        body: "Just the video, with a menu beside it to edit the post and a comment icon to open comments. Clean, and the team liked it.",
        dropped: "It meant redoing a view that was finished and about to go live.",
        badge: "My proposal",
      },
      {
        title: "Improve the existing view",
        body: "Keep the layout, and give the post its own header above the comments, so the post's actions sit with the post instead of inside the comments.",
        chosen: true,
      },
    ],
    reasoning: [
      "In the end, I improved the existing view. The feature was close to release, and a bigger redesign would have delayed it for a gain that could come later.",
    ],
    next: [
      "I added a header to the post with its title, when it was posted, likes and comments, and its own menu for Edit, Copy Post ID, Hide and Delete. I also explored showing post metrics (CTR, unique views, likes, comments) in the same header.",
    ],
    result: ["The header shipped, and editing now reads as part of the post. The metrics version is a next step the team may add later."],
    media: [
      sfRowBare(
        "Tabs for Edit Post and Comments, the YouTube Shorts style view with the video alone and a menu beside it, and the post header that shipped, with the post's own menu for Edit, Copy Post ID, Hide and Delete.",
        sf("d-tab", "Tabs", "dropped"),
        sf("d-shorts", "YouTube Shorts style", "dropped"),
        sf("d-header", "Post header", "shipped"),
      ),
    ],
  },
  {
    title: "Why moderation uses a dropdown, not tick and cross buttons",
    hook: "I argued for the faster design. After several rounds of debate, the team chose a different one, and I designed that one.",
    before: [
      "The spec first said reported content should stay visible while it waited for review, like on Instagram and TikTok. Then the flow changed. A severe report hides a comment straight away, a comment that collects enough reports is hidden too, and milder reports stay visible until the brand reviews them. So merchants needed a quick way to decide, item by item, whether something stays visible or gets hidden.",
    ],
    turningIntro: "There were two options.",
    options: [
      {
        title: "Tick and cross buttons",
        body: "A tick makes the item visible and marks it as reviewed; a cross hides it. One click per item, which is fast for a long list.",
        dropped: "Icons on their own can be read in different ways, and the design didn't show a reported item's current status.",
        badge: "My proposal",
      },
      {
        title: "A dropdown",
        body: "Each choice is written out in words. One extra click per item, but nothing to guess.",
        chosen: true,
        badge: "Team's choice",
      },
    ],
    reasoning: [
      "The PM and I discussed it over several rounds. The PM's point was that the buttons didn't clearly say what each action does, and my design didn't show the current status of a reported item. A status dropdown on hover solved both. The action is written out, and the status is always visible. The team went with the dropdown.",
    ],
    next: ["I updated the moderation designs to match the PM's prototype:"],
    nextList: [
      "A status dropdown on hover instead of buttons",
      "Two sections instead of three",
      "Report reasons as plain labels instead of colored tags, which pulled attention and needed a legend",
      "A button in the review popup that opens the post in the feed, so merchants can see the comments around it",
    ],
    result: [
      "The PM signed off on the updated design the next day, and the dropdown version shipped.",
      "A tick could mean “reviewed” or “visible”, and a written label removes that guess, even if it costs one more click.",
    ],
    media: [
      sfRowBare("The first version with three tabs and colored tags, my tick and cross proposal, and the status dropdown that shipped.", sf("m-v1", "First version", "dropped"), sf("m-v2", "Tick and cross", "dropped"), sf("m-reported", "Status dropdown", "shipped")),
    ],
  },
  {
    title: "Why access controls became one dropdown per question",
    hook: "Access controls went through four versions in three weeks, more review rounds than any other screen in Social Feed.",
    before: [
      "Brands needed to decide three things, who can see the feed, who can post and who can like, comment and reply. Each question had the same three answers, everyone, everyone except some customers, or only some customers, picked with customer tags.",
      "The first version on 8 September gave every answer its own card with a description, so the page showed nine cards with a tag picker, a blue note and an orange warning opening inside them. It was clear, but long, and the same words repeated three times.",
    ],
    turningIntro: "Each round fixed part of it.",
    options: [
      {
        title: "Radio cards, 8 September",
        body: "Three cards per question, each with a description, and the tag picker opening inside the chosen card.",
        dropped: "Nine cards for three choices made a long, repetitive page.",
      },
      {
        title: "A dropdown with notes, 9 September",
        body: "One dropdown per question, which made the page much shorter.",
        dropped: "The blue login note and the orange warning still showed under every question, so three of each were on screen at once.",
      },
      {
        title: "Inline radio buttons, 24 September",
        body: "The three answers in one line, with the login note moved into a tooltip and the warning turned into plain helper text.",
        dropped: "Nine radio buttons were back on the page. The next round returned to a dropdown and kept the tooltip and helper text.",
        badge: "My proposal",
      },
      {
        title: "A dropdown with a tag button, the final round",
        body: "One dropdown per question, an Add Customer Tag button under it, plain helper text, and the login note in a tooltip.",
        chosen: true,
      },
    ],
    reasoning: [
      "The last version kept what worked from each round, the short page from the dropdown and the quiet notes from the inline version. Each question now takes three lines instead of a block of cards and banners.",
    ],
    next: ["I then designed what shoppers see in the app for each setting, full access, posting restricted, two options for when commenting is restricted, both restricted, no access and a prompt to log in."],
    result: ["The final version shipped as Feed Access Controls in the dashboard."],
    media: [
      {
        ...sfRowBare(
          "Top left, radio cards on 8 September. Top right, a dropdown with notes under every question on 9 September. Bottom left, inline radio buttons with the note in a tooltip on 24 September. Bottom right, the dropdown with an Add Customer Tag button that shipped.",
          sf("ac-v1", "Radio cards", "dropped"),
          sf("ac-v11", "Dropdown with notes", "dropped"),
          sf("ac-v20", "Inline radio buttons", "dropped"),
          sf("ac-v2", "Shipped", "shipped"),
        ),
        grid: true,
      },
    ],
  },
];

const superfansSocialFeed: CaseStudy = {
  slug: "superfans-social-feed",
  iphoneFrames: true,
  brand: "#915EE9",
  cardTitle: "Social Feed for Superfans",
  cardSummary:
    "A video feed shoppers can buy from, and merchants can moderate, inside each brand's own Shopify app.",
  proof: "20+ brands signed up after a Social Feed demo",
  tone: "violet",
  image: "/assets/superfans/overview.webp?v=2026-11-26",
  imageClass: "project-image--superfans",
  browserUrl: "superfans.io/dashboard · Social Feed",
  headline: "An Instagram-style shopping feed inside brands' own apps that won Superfans 20+ new brands",
  summary:
    "Social Feed adds a short video feed to each brand's app. Shoppers watch, like, comment, buy tagged products and post their own content, while merchants publish posts, bring in their Instagram videos, and moderate what their community shares. I was the only designer on it. I designed the shopper app and the merchant dashboard, from the first wireframes to design QA on the built product.",
  lead: [
    "The core design for both releases was ready in under three months, from January 2026, and the feature has kept improving in phases since. It also became the sales demo. We pitched it to more than 30 brands, each with a prototype in its own brand style, and more than 20 of them signed up for a monthly plan.",
  ],
  stats: [
    { value: "2 to 3 months", label: "Core design" },
    { value: "20+", label: "Brands signed up after the demo" },
    { value: "4.9 / 5", label: "[Rated on Shopify](https://apps.shopify.com/vajro)" },
    { value: "Only designer", label: "Spec to QA" },
  ],
  meta: [],
  hero: {
    caption: "The merchant's Social Feed dashboard, with a post in the phone preview beside its comments.",
    src: "/assets/superfans/overview.webp?v=2026-11-26",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "Brands were selling on social platforms, not in their own apps",
      intro: "Social Feed was one part of a wider Community push at Superfans.",
      story: [
        {
          label: "The user problem",
          text: "Shoppers had no reason to open a brand's app unless they already meant to buy. Merchants were already making videos for Instagram and TikTok, but had no time to create more content for an app with nowhere to show it.",
        },
        {
          label: "The business problem",
          text: "Brands post videos on Instagram and TikTok, run live sales on social platforms, and send shoppers back and forth between apps. Inside their own app there was no place for that content, so the attention brands earned with video went to other platforms.",
        },
        {
          label: "Why it was worth solving",
          text: "A shopper who watches on Instagram buys on Instagram's terms, or not at all. For Superfans, an app that shoppers open only to check out is hard for a brand to justify paying for each month. Something worth opening without a purchase in mind makes the app worth keeping.",
        },
      ],
      mapping: [
        ["Brand apps had no place for video content", "Bring shoppers back every day with a shoppable video feed", "Work on both iOS and Android"],
        ["Merchants lacked time to create new content", "Keep feeds fresh by reusing merchants' Instagram videos", "Build while demos to brands were still running"],
        ["Shopper posts and comments needed control", "Let shoppers post and comment without risk to the brand", "Merchants control anything shoppers post"],
        ["Shoppers needed to find the new feed", "Turn watching into buying, from a Feed tab with tagged products", "Fit existing brand apps and the Superfans dashboard"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How one video becomes a sale, then a shopper's own post",
      story: [
        {
          text: [
            "**Aditya** runs the app for Thread & Care, a scrubs brand on Superfans. **Karan** is a nurse who shops there.",
            "Aditya brings in Instagram videos and answers Karan's question from the dashboard.",
            "Karan buys a sweatshirt from another nurse's video, then posts one of his own.",
          ],
        },
      ],
      walkthrough: {
        people: [
          { key: "aditya", name: "Aditya", side: "Dashboard", avatar: "/assets/superfans/people/aditya.webp", color: "var(--brand)" },
          { key: "karan", name: "Karan", side: "App", avatar: "/assets/superfans/people/karan.webp", color: "#E8774B" },
        ],
        steps: [
          { who: "aditya", screen: sf("d-import").src, device: "desktop", x: 0.68, y: 0.86, action: "Import 2 posts", line: "Our best videos are already on Instagram. I pick two recent ones and bring them into the app." },
          { who: "aditya", screen: sf("d-newpost").src, device: "desktop", x: 0.9, y: 0.185, action: "Update post", line: "On the new Pulmonary Pink post, I point the button to our Valentine's collection and check the phone preview." },
          { who: "karan", screen: sf("p-feed").src, device: "phone", x: 0.5, y: 0.955, action: "Feed", line: "I'm Karan, a nurse. Between shifts I open the brand's app and find a new Feed tab." },
          { who: "karan", screen: sf("p-feed").src, device: "phone", x: 0.92, y: 0.78, action: "Comments", line: "The first video is the new pink scrubs. I like it and open the comments." },
          { who: "karan", screen: sf("p-comments").src, device: "phone", x: 0.55, y: 0.915, action: "Add a comment", line: "Will they last a 12-hour shift? I ask before I buy." },
          { who: "aditya", screen: sf("d-header").src, device: "desktop", x: 0.915, y: 0.88, action: "Send reply", line: "His question shows up beside the video in my dashboard, so I answer it right there." },
          { who: "karan", screen: sf("p-feed").src, device: "phone", x: 0.86, y: 0.1, action: "Open", line: "A notification tells me the brand replied.", banner: { title: "Thread & Care replied", body: "“Yes, they're built for 12-hour shifts…”" } },
          { who: "karan", screen: sf("p-highlight").src, device: "phone", x: 0.09, y: 0.1, action: "Back to the feed", line: "It opens with the reply highlighted, so I don't have to hunt for it. That settles it." },
          { who: "karan", screen: sf("u-posted").src, device: "phone", x: 0.38, y: 0.8, action: "Product tag", line: "Further down, another nurse is wearing the sweatshirt I've wanted. I tap its tag." },
          { who: "karan", screen: sf("pdp-feed").src, device: "phone", x: 0.5, y: 0.2, action: "Add to cart", toast: "Added to cart", line: "It opens the product page. I pick my size and add it to my cart." },
          { who: "karan", screen: sf("pdp-feed").src, device: "phone", x: 0.5, y: 0.66, action: "Share Yours", line: "A week later it arrives. I come back to the same page to share my own video." },
          { who: "karan", screen: sf("pdp-post").src, device: "phone", x: 0.5, y: 0.867, action: "Post", line: "The sweatshirt is already tagged. I add a caption and post." },
          { who: "karan", screen: sf("u-review").src, device: "phone", x: 0.5, y: 0.864, action: "Done", line: "My post goes to the brand for review before anyone sees it." },
          { who: "aditya", screen: sf("m-review").src, device: "desktop", x: 0.58, y: 0.754, action: "Keep it visible", line: "Reported posts and comments wait in one list. The severe ones already hid on their own. This one, I decide to keep." },
        ],
        end: {
          title: "Karan's video goes live with the sweatshirt tagged",
          body: "Once Aditya approves it, the next nurse who scrolls past can buy in one tap. The brand gets a sale, a review and new content, without filming any of it.",
        },
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "Video, posting and moderation, built for both sides",
      items: [
        {
          area: "App",
          title: "A vertical feed where shoppers watch, buy and answer",
          noticed: "Shoppers already know how to scroll a vertical video feed. What they couldn't do was buy the thing in the video without leaving the app they were watching in.",
          did: "Added a Feed tab to the bottom bar that opens a full screen vertical feed. Each post carries a product tag that opens the product page in one tap, plus likes, comments and an expandable caption. Polls and this or that questions fill a slot like a video, so brands collect first hand answers inside the scroll.",
          why: "Shoppers already know this pattern, and buying and answering are built into it.",
          after: "Watching, buying and answering in one feed.",
          highlights: ["Feed tab", "Product tag", "Polls", "This or that"],
          prototype: "sf-feed",
          media: sfRow("The feed with the Feed tab, and a product tag on a post.", sf("p-feed"), sf("u-posted")),
        },
        {
          area: "App",
          title: "Comments with replies, reporting and every state",
          noticed: "Comments are where a community forms, so half a system wouldn't do.",
          did: "Designed replies, editing, deleting with confirmation, an empty state and avatar variations. Shoppers and the brand can report a comment, with a reason. A severe report hides the comment straight away, and so does reaching a set number of reports. Milder reports stay visible and go to the brand's dashboard, where the brand decides whether to keep the comment up or hide it. Anything opened from a notification is highlighted, with a back button.",
          why: "Covering every state makes the conversation feel trustworthy. The worst comments disappear before they can do harm, and a simple disagreement isn't silenced on one report.",
          after: "A complete comments system, down to notifications.",
          highlights: ["Replies", "Edit and delete", "Report with reason", "Brand decides"],
          media: sfRowBare("The comments sheet, reporting with a reason, the confirmation and deleting a comment.", sf("p-comments"), sf("p-report"), sf("p-report2"), sf("p-delete")),
        },
        {
          area: "Posting",
          title: "Shoppers post from the feed or a product page",
          noticed: "Shoppers needed a simple way to share, and the best moment to post about a product is while looking at it.",
          did: "A shopper picks a photo or video, writes a caption, tags the products in it and shares. The post then goes under review, and the flow covers every state after that, from rejected to published or failed to upload. A feed icon on the product page starts a post with that item already tagged.",
          why: "A shopper always knows what happened to their post, and posting about a product takes one step less.",
          after: "A full posting flow, also one tap away on the product page.",
          highlights: ["Pick media", "Caption", "Tag products", "Under review"],
          media: sfRowBare("Picking media, writing a caption, tagging products, and the post under review.", sf("u-picker"), sf("u-caption"), sf("u-multi"), sf("u-review")),
        },
        {
          area: "Dashboard",
          title: "Merchant posts with a live preview, or from Instagram",
          noticed: "Merchants needed one place to set up a post, and shouldn't have to create content twice.",
          did: "Designed a New Post panel that starts empty, with a drag and drop area for photos and videos and a phone preview beside it. As the merchant adds media, a description, redirection, like and comment toggles and visibility, the preview fills in. Merchants can also link Instagram and import several posts at once from their own or tagged posts.",
          why: "Seeing the result while editing removes guesswork, and what brands already have fills the feed in a few clicks.",
          after: "New posts with a live preview, or existing Instagram videos in a few clicks.",
          highlights: ["Live preview", "Redirection", "Instagram import", "Multi-select"],
          media: sfRowBare("The empty New Post panel before anything is uploaded, and the Instagram import modal.", sf("d-empty"), sf("d-import")),
        },
        {
          area: "Moderation",
          title: "One list to review everything shoppers report",
          noticed: "Once shoppers could post and comment, brands needed to deal with what got reported without watching the feed all day.",
          did: "Designed Feed Moderation, a list of every reported post and comment with the number of reports, the reason and the date. Severe or repeatedly reported comments are hidden automatically, shopper posts wait for the brand's approval before going live, and everything else stays visible until the brand decides. A status dropdown on each row lets the brand keep an item visible or hide it, and reviewed items move to their own tab. Multi-select handles several at once, and a review popup opens the post in the feed to see the comments around it.",
          why: "The worst content is gone at once, and for everything else the brand makes the call.",
          after: "One place to review everything reported, with a clear decision for each item.",
          highlights: ["Severe reports auto-hidden", "Status dropdown", "Reviewed tab", "Multi-select"],
          media: sfRowBare("The Reported tab with its status dropdown, and reviewing a reported post.", sf("m-reported"), sf("m-review")),
        },
        {
          area: "Access",
          title: "Access controls for who can view, post and comment",
          noticed: "Some brands want the feed open to everyone, others only to certain customers.",
          did: "Designed Feed Access Controls with Everyone, Everyone except specific customers, or Only specific customers, using customer tags. Restricted shoppers see clear app states for posting, commenting or both.",
          why: "When access is limited, shoppers should know why instead of hitting a wall.",
          after: "Brands decide who can view, post and comment, and the app explains it.",
          media: { ...sfRowBare("Access control options, and the restricted views in the app.", sf("ac-only"), sf("a-comment"), sf("a-feed")), phone: false },
          highlights: ["Everyone", "Everyone except", "Only specific customers", "Restricted states"],
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "A visual layout over a table, a clearer post view, and two dropdowns over buttons",
      items: superfansDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on Supernova, the design system I created",
      intro:
        "The Superfans dashboard runs on Supernova, a design system I built on my own. Social Feed's dashboard screens started from its parts, and I built the pieces it was missing as new components.",
      highlight: {
        title: "A system I built end to end",
        body: "I created Supernova by myself, from colors, type and spacing to around 1,500 components and variants across 18 component pages.",
      },
      story: [
        {
          label: "What's inside",
          text: [
            "Gray, brand, error, warning and success color scales, with gray in light and dark modes and every swatch marked with its AA or AAA contrast. A Figtree type scale from 12px to 72px with 88 text styles, an 18 step spacing scale and seven shadow levels.",
            "On top of these sit the components, from buttons, inputs, toggles and checkboxes to tables, date pickers, modals, tabs and file upload, plus the Superfans sidebar and top navigation. Buttons alone have 437 variants across four sizes, five styles, icon positions, a destructive version and four states.",
          ],
        },
        {
          label: "What Social Feed added",
          text: "Social Feed needed parts Supernova didn't have yet. I built each one as a component with a variant for every state, so developers could build a state once and reuse it across the feed, posting and the dashboard.",
        },
      ],
      levelsMedia: {
        caption: "",
        alt: "Pages from the Supernova library in Figma. The color scales with contrast ratings, the Figtree type scale, and every button variant.",
        row: [
          { src: "/assets/superfans/supernova/colors.webp?v=2026-12-13", size: [2400, 1207], label: "Colors" },
          { src: "/assets/superfans/supernova/type.webp?v=2026-12-13", size: [1586, 972], label: "Type scale" },
          { src: "/assets/superfans/supernova/buttons.webp?v=2026-12-13", size: [2400, 1790], label: "Buttons" },
        ],
      },
      patterns: [
        { title: "Feed blocks", body: "Video posts, image carousels, polls and this or that questions, each sized to fill one slot in the feed." },
        { title: "Comments", body: "A comment, its replies, likes and actions, plus the reported state merchants see in the dashboard." },
        { title: "Posting and the dashboard", body: "The file selector with its loading and error states, product tagging, and the panel for new and imported posts." },
      ],
      gallery: [
        { caption: "", alt: "All the Social Feed components in one frame. Poll and this or that blocks, the comments sheet and replies, the post properties panel, comment states, the Add new menu, file selector states and product tagging.", src: "/assets/superfans/ds-all.webp?v=2026-12-11", size: [3000, 2363], browser: false, wide: true },
      ],
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "Two releases in three months, then demos for 30+ brands",
      intro:
        "Social Feed didn't arrive in one release. I finished the designs for release one and release two within three months of starting in January. We pitched it to more than 30 brands with a Figma prototype in each brand's own style, and more than 20 of them signed up for a monthly plan. Development ran alongside the demos. The feature keeps improving in phases.",
      steps: [
        {
          label: "The spec",
          title: "Starting from the PM's spec and its two releases",
          body: "The idea came from Instagram Reels and TikTok, where brands show products inside a stream of videos. The PM's spec split the work into two releases. The first was a feed run by the brand, with Instagram imports, likes, comments and reporting. The second let shoppers post, with the moderation that needs.",
          details: ["It also fixed rules like vertical 9:16 media, 3 to 60 second videos and a 500 character comment limit, which shaped every screen that followed."],
          media: { ...sfRow("Release one, the brand's feed, and release two, shoppers posting.", sf("p-feed", "Release 1, brand feed"), sf("u-picker", "Release 2, shoppers post")), caption: "" },
        },
        {
          label: "Competitors",
          title: "What competitors offered, and the gap they left",
          body: "Shoppable video was everywhere, but always run by the brand. Tapcart, the closest app platform, adds a “For You” video feed through Tolstoy as an integration block. Videowise and Firework put shoppable videos on the web store and the Shop app, and import Instagram and TikTok clips. Yotpo shows a gallery of customer photos that the brand picks, mostly sent in with reviews.",
          details: ["None of them let shoppers post or comment inside the brand's own app. Instagram and TikTok do, but there the platform runs the community, not the brand. That gap set the direction: a native feed where shoppers take part, with the brand in control of moderation."],
          media: { ...sfShot("What each competitor offered, next to what Social Feed set out to build.", "competitors"), caption: "" },
        },
        {
          label: "Shopper feed",
          title: "Designing the shopper feed first, then comments",
          body: "The app came first, because it is what shoppers see and what brands sell to. I started from the full screen vertical feed, then worked out everything that sits on top of a video, the product tag, likes, comments, the caption and the Feed tab in the bottom bar.",
          details: ["Then came the comments, with replies, editing, deleting, reporting and empty states. The feed went through three versions before it was marked ready for development. Between the first version and the one that shipped, the comments sheet moved to bigger like buttons, the shopper's own avatar next to the input and an (Edited) label, and lost the separate send button."],
          media: { ...sfRow("The feed, and the first comments sheet next to the shipped one.", sf("p-feed", "Feed"), sf("c-v1", "Comments, first version"), sf("p-comments", "Comments, shipped")), caption: "" },
        },
        {
          label: "Dashboard",
          title: "The dashboard, where brands run their feed",
          body: "With the shopper feed in place, I designed the dashboard brands use to run it. The first layout reused the app builder's panels, the second was a table of posts, and the third, a phone preview with the post's details beside it, is the one that shipped.",
          details: ["From there it grew to comments, the grid view, Instagram import with multi-select, post properties, and loading and error states for uploads."],
          media: { ...sfRow("The single post view, and importing posts from Instagram.", sf("d-header", "Post view"), sf("d-import", "Instagram import")), caption: "" },
        },
        {
          label: "Shoppers posting",
          title: "Letting shoppers post, from picker to review",
          body: "The second release let shoppers post, from the feed or from a product page. The flow starts with storage access and a file picker, then a caption, product tagging and a preview. The first version had separate video and photo pickers, a crop preview for 1:1, 9:16 and 16:9, and one tagged product. It became one picker for both, vertical media only, and up to five tagged products.",
          details: ["I also covered what can go wrong, like unsupported or too large files, and every state after sharing, from under review to rejected, published or failed to upload."],
          media: { ...sfRow("The first picker next to the final one, and the post under review.", sf("u-v1", "First version"), sf("u-picker", "Final picker"), sf("u-review", "Under review")), caption: "" },
        },
        {
          label: "Moderation",
          title: "Moderation and access, as shoppers began to post",
          body: "Once shoppers could post, merchants needed control. The first moderation design had three tabs, Reported, Auto-hidden and Resolved, with colored tags for each reason. When the spec changed so that only severe or repeatedly reported comments are hidden automatically, and the rest waits for the brand, it became two tabs with a status dropdown on each row.",
          details: ["Feed settings and access controls came last, so brands can choose who can view the feed, post and comment, using customer tags. Access controls went through four versions, covered in the decisions above."],
          media: { ...sfRow("Reviewing posts and the feed settings.", sf("m-review", "Review"), sf("m-settings", "Feed settings")), caption: "" },
        },
        {
          label: "Brand prototypes",
          title: "Testing the idea with brands before development",
          body: "Before committing to the full build, I checked the idea with the people who would pay for it. For more than 30 brands, I made a Figma prototype in the brand's own style, so the owner could see the feed as it would look in their app and tell us whether it would help them sell.",
          details: ["The prototypes reused the same components, with each brand's colours, logo and videos from its own Instagram. The first 5 to 10 demos showed brands wanted it, so development started while the demos continued, and the core build took about ten days. In the end more than 20 brands signed up."],
          media: {
            caption: "",
            alt: "Social Feed prototypes for four brands, Big Boom, Throwback, One Bone and Zero Foxtrot, each scrolling slowly through its own feed.",
            phone: true,
            row: (["bigboom", "throwback", "onebone", "zerofoxtrot"] as const).map((b, i) => ({
              src: `/assets/superfans/brands/${b}-feed.mp4?v=2026-12-13`,
              size: [374, 812] as [number, number],
              label: ["Big Boom", "Throwback", "One Bone", "Zero Foxtrot"][i],
            })),
          },
        },
        {
          label: "Reviews and QA",
          title: "Reviews with the team, then QA on the built app",
          body: "Every round was reviewed with the design team, the PM and the CEO, and logged as a version on the canvas. Access controls took the most rounds, four versions in three weeks. Once each area was built, I checked it against the designs and logged every issue with a screenshot and the matching design for developers to fix. Most were visual, like spacing, alignment and states that didn't match.",
          media: { ...sfShot("The design QA sheet, each issue next to its design.", "qa"), caption: "", browser: false },
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "Onboarding, analytics and new blocks",
      tag: "Next",
      items: [
        {
          title: "Introducing the feed to shoppers",
          body: "A swipe up hint, an “Introducing Social Feed” sheet and a feed section on the product page are designed and not live yet. Light hints where shoppers already are, instead of a long tutorial.",
        },
        {
          title: "Post metrics for merchants",
          body: "CTR, unique views, likes and comments in the post header, so merchants see which videos actually lead to sales.",
        },
        {
          title: "More ways to take part",
          body: "Order ratings and open questions as custom blocks, for more engagement and more first hand data.",
        },
      ],
      media: [
        sfRowBare("The onboarding designs waiting to ship, the swipe up hint, the intro sheet and the feed section on the product page.", sf("o-swipe"), sf("o-sheet"), sf("o-pdp")),
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What a social feature taught me",
      items: [
        { title: "Let the content decide the layout.", body: "Short videos needed a visual grid, not the builder layout or a table." },
        { title: "Shipping on time is part of the design.", body: "I improved the post view and saved the better idea for later." },
        { title: "Every social feature needs a safety feature.", body: "Shopper posting worked because merchants could review and control it." },
        { title: "Disagree, then commit.", body: "A labelled dropdown cost a click but removed the guesswork, so I designed it." },
        { title: "Design isn't done at handoff.", body: "Reviewing the built product caught the details that make it feel finished." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From a shopping app to a place to hang out",
      before: "Brand apps built only for buying, with no place for video, shopper posts or a community",
      beforeStat: { value: "0", label: "Videos inside the app" },
      after: "Videos to shop, comments, shopper posts and tools to keep it safe, and a demo that wins new brands",
      stat: { value: "20+", label: "Brands signed up after the demo" },
    },
  ],
};


// ---------- Expenzo screenshots ----------
// Exported from the project's Figma file at 2x. Bump when replaced.
const EX_VERSION = "2026-11-29";

const exSizes = {
  splash: [784, 1700], reminder: [784, 1700], home: [784, 1700], camera: [784, 1700], scanning: [784, 1700],
  "scan-status": [784, 1700], "scan-done": [784, 1700], record: [784, 1700], "select-category": [784, 954],
  "add-category": [784, 1700], "record-category": [784, 1700], "home-updated": [784, 1700], analytics: [784, 1700],
  "repeat-edit": [784, 1700], "repeat-sheet": [784, 520], "repeat-set": [784, 1700], "analytics-export": [784, 1700],
  export: [784, 1700], exported: [784, 1700], "failed-notified": [784, 1700], "failed-popup": [784, 1700],
  "record-empty": [784, 1700], "tax-sheet": [784, 500], "fab-menu": [720, 340], "manual-record": [784, 1700],
  "first-scanning": [784, 1700], "first-two-status": [784, 1700], "first-being-scanned": [784, 1700], "first-add": [784, 1700],
  "first-analytics": [784, 1700], "first-home": [784, 1700], "var-home-same": [784, 1700], "var-home-green": [784, 1700],
  filter: [784, 1700], "var-txn-old": [784, 1700], "sketch-00": [453, 854], "sketch-02": [453, 854], "sketch-04": [453, 854],
  "sketch-06": [453, 854], "sketch-08": [453, 854], "sketch-10": [453, 854], "ledger-excel": [1620, 480], zoho: [930, 605],
  bookipi: [930, 605], "record-tax": [784, 1700], "manual-attach": [784, 1700],
  "record-category-sheet": [784, 1700], "repeat-edit-sheet": [784, 1700], "analytics-menu": [784, 1700],
} satisfies Record<string, [number, number]>;

type ExShot = keyof typeof exSizes;

const ex = (name: ExShot, label?: string, status?: MediaFrame["status"]): MediaFrame => ({ src: `/assets/expenzo/${name}.webp?v=${EX_VERSION}`, size: exSizes[name], label, status, noDevice: name.startsWith("sketch-") });
const isPhone = (size: [number, number]) => size[1] > size[0] * 1.6;
const exShot = (alt: string, name: ExShot): MediaItem => ({ caption: "", alt, src: ex(name).src, size: exSizes[name], phone: isPhone(exSizes[name]) });
const exRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row, phone: row.some((f) => isPhone(f.size)) });
// Shows the alt text as a visible caption, so a Dropped or Shipped tag has a line to sit on.
const exCap = (item: MediaItem): MediaItem => ({ ...item, caption: item.alt ?? "" });

const expenzoDecisions: DecisionItem[] = [
  {
    title: "Why the expense form copies the ledgers owners already keep",
    hook: "Articles told me what businesses should track. Ledgers told me what they actually write down.",
    before: [
      "My early expense form had a name, an amount and a category. General research on small businesses was too broad to say which fields mattered for GST.",
    ],
    turningIntro: "There were two ways to decide the fields.",
    options: [
      {
        title: "A generic expense form",
        body: "Quick to fill and familiar from personal finance apps.",
        dropped: "It missed what accountants need for GST, like invoice number, GST number, merchant and tax split.",
      },
      {
        title: "Fields taken from real records",
        body: "Match the columns in owners' notebooks and sales and purchase sheets.",
        chosen: true,
      },
    ],
    reasoning: [
      "A small business owner who runs a 10-person printing company showed me his handwritten expense book and the Excel sheet he sends his auditor. Interviews with four more owners confirmed the same structure.",
    ],
    next: [
      "Record Expense follows that format, with date, time, name, invoice or reference number, GST number, merchant, category, amount and tax type. A secondary-research question shaped the tax field. Within a state, 18% GST splits into 9% CGST and 9% SGST, while sales across states use IGST.",
    ],
    result: [
      "An owner can check a scanned receipt against the same columns they already know, and the export lines up with what the accountant expects.",
    ],
    media: [
      { ...exCap(exShot("A real expense notebook and the sales sheet sent to the auditor, with the columns that shaped the form.", "ledger-excel")), wide: true },
      exRow("The Record Expense form and the tax type choice.", ex("record", "Record Expense"), ex("record-tax", "Choosing the tax type")),
    ],
  },
  {
    title: "Why scanning runs in the background instead of holding the screen",
    hook: "Ravi has a month of receipts to get through. Should he stare at a progress bar for each one?",
    before: [
      "In my first flow, a scan opened a pop-up that stayed until the receipt was read. Checking on a scan meant opening a separate “Receipt Being Scanned” page, and failed scans sat in their own list.",
    ],
    turningIntro: "I worked through three versions.",
    options: [
      {
        title: "Wait on the scanning pop-up",
        body: "Simple to build and easy to follow, one receipt at a time.",
        dropped: "With a stack of bills, waiting on every scan turns automation back into a chore.",
      },
      {
        title: "Two status rows and a status page",
        body: "“Receipts Being Scanned” and “Scan Receipt Failed” on All Transactions, each opening its own page.",
        dropped: "Two rows for one job, and an extra page just to learn whether a scan worked.",
      },
      {
        title: "Scan in the background, then notify",
        body: "One “Receipt Scan Status” row, a notification when reading finishes, and a tap straight into the filled-in expense.",
        chosen: true,
      },
    ],
    reasoning: [
      "Zoho Expense lets people keep using the app while a receipt is read, and that answered my ambiguity about whether the overlay should block the screen. Merging the rows and adding a notification removed the trip to a status page.",
      "Reading a receipt is an AI guess, and it can be wrong. So a finished scan never saves on its own. It opens Record Expense with every field filled in, and the owner checks it before it counts. The automation does the typing, the person keeps the final say.",
    ],
    next: [
      "I merged both statuses into a single row, added “Receipt autoscanning completed” and “Receipt auto scanning failed” notifications, and sent successful scans directly to Record Expense.",
    ],
    result: [
      "The final flow lets Ravi scan, keep browsing, and review each receipt when it's ready.",
    ],
    media: [
      exRow(
        "First, two status rows and a page for checking a scan. Finally, one status row and a notification when the scan is read.",
        ex("first-two-status", "Two status rows", "dropped"),
        ex("first-being-scanned", "A status page", "dropped"),
        ex("scan-status", "One status row", "shipped"),
        ex("scan-done", "Notified when done", "shipped"),
      ),
    ],
  },
  {
    title: "Why the scanning pop-up lost its “Add Manually” button",
    hook: "Three buttons on a pop-up that only needs to say “please wait”. Which ones earn their place?",
    before: [
      "Following Zoho Expense, the first scanning pop-up offered Wait for Autoscan, Add Manually and Delete Receipt. Scanning can misread receipts, especially poor photos and handwriting, so a manual route felt necessary.",
    ],
    turningIntro: "I weighed three versions of that pop-up.",
    options: [
      {
        title: "Wait, Add Manually and Delete",
        body: "Every route is available at once.",
        dropped: "Testers couldn't tell whether Add Manually stopped the scan or saved the receipt, and typing isn't needed while a scan might still work.",
      },
      {
        title: "Wait and Retake",
        body: "Retake would replace Delete, for a blurry photo.",
        dropped: "A retake makes more sense after a failure than during a scan, and Delete still lets people undo a mistake.",
      },
      {
        title: "Wait and Delete while scanning, Add Manually and Retake on failure",
        body: "Each choice shows up only when it's useful.",
        chosen: true,
      },
    ],
    reasoning: [
      "The manual route didn't disappear. It moved to the moment it matters, when a scan fails, with the receipt photo already attached to the empty form.",
    ],
    next: [
      "I rebuilt the scanning pop-up with two actions and designed a separate “Scanning Failed” pop-up offering Add Manually or Retake Receipt.",
    ],
    result: [
      "Fewer choices while waiting, and a clear way forward when reading fails.",
    ],
    media: [
      exRow(
        "The first scanning pop-up with three buttons, then the final pop-ups with two actions while scanning, and the failure state.",
        ex("first-scanning", "Three buttons", "dropped"),
        ex("scanning", "While scanning", "shipped"),
        ex("failed-popup", "When a scan fails", "shipped"),
      ),
    ],
  },
  {
    title: "Why exporting got its own screen instead of a menu item",
    hook: "An export that lives behind three dots works for one file. GST filing needs the right file.",
    before: [
      "In the first cut, the Analytic Report had a three-dot menu with Share, Export as PDF and Export as XLS. Analytics only listed data by week, month or year.",
    ],
    turningIntro: "There were two versions.",
    options: [
      {
        title: "Export from a three-dot menu",
        body: "Fast, and out of the way.",
        dropped: "No way to pick dates or transaction types, and my self-review asked whether anyone would find the menu at all.",
      },
      {
        title: "A dedicated Export screen",
        body: "Pick a date range, Expense, Income or Both, the B2B and B2C groupings, and Excel or PDF.",
        chosen: true,
      },
    ],
    reasoning: [
      "GST work runs on deadlines in a month, and an accountant needs purchases and sales split the way the return is filed. Zoho Books groups its reports by sales and expenses, which suggested the categories.",
      "Testers also asked to filter by specific dates and by category, so the same thinking went into a new Filter page.",
    ],
    next: [
      "I moved export to an icon on the Analytic Report that opens the Export screen, added a “File exported” notification, and designed a Filter page with transaction type, B2B and B2C groupings and expense categories.",
    ],
    result: [
      "Ajay, one of the testers, singled out filtering by B2B and B2C and exporting to Excel or PDF as what made tax reporting easier.",
    ],
    media: [
      exRow(
        "Exporting from a three-dot menu, then the final Export screen and the Filter page.",
        ex("analytics-menu", "Three-dot menu", "dropped"),
        ex("export", "Export screen", "shipped"),
        ex("filter", "Filter page", "shipped"),
      ),
    ],
  },
];

const expenzo: CaseStudy = {
  slug: "expenzo",
  brand: "#3F6E4E",
  iphoneFrames: true,
  cardTitle: "Expenzo, an expense tracker",
  cardSummary:
    "Scan a receipt, get the GST details filled in, and export a month of expenses for the accountant.",
  proof: "5 owner interviews, 3 usability tests",
  tone: "peach",
  image: "/assets/expenzo/card.webp?v=2026-11-22b",
  previewScreens: ["home", "scan-done", "record", "analytics"].map((name) => `/assets/expenzo/${name}.webp?v=2026-11-22b`),
  imageClass: "project-image--expenzo",
  headline: "Designing an expense tracker that ends a month of typing bills into Excel before every GST deadline",
  summary:
    "Expenzo is a concept mobile app for small business owners in India. It scans receipts, fills in the invoice and GST details, sorts expenses into categories, repeats regular bills and exports a file that's ready for the accountant.",
  lead: [
    "I designed it on my own over three months, from picking the problem out of 18 options to a tested prototype. I interviewed five business owners, studied five competing apps and tested the first version with three people.",
    "The challenge was that the people who need automation most trust it least. One owner had tried scanning apps and found that correcting their mistakes took as long as typing. The hardest call was how much of the scanning to hide, and how much to show.",
  ],
  stats: [
    { value: "Concept", label: "Self-initiated, not shipped" },
    { value: "3 months", label: "Sep to Nov 2024" },
    { value: "5 owners", label: "Interviewed for research" },
    { value: "Designer", label: "Solo, research to prototype" },
  ],
  meta: [],
  hero: {
    caption: "Expenzo's home, a receipt being scanned, the filled-in expense and the Export screen.",
    src: "/assets/expenzo/hero.webp?v=2026-11-22b",
    browser: false,
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "Bookkeeping that happens in notebooks, spreadsheets and a monthly rush",
      story: [
        {
          label: "The user problem",
          text: [
            "Kalim runs an IT services company and enters every expense twice, once in Excel and once in Tally. For GST, “it's often a rush at the end of the month to organize everything properly and submit it on time.”",
            "Raja runs eight cars for a travel business. Fuel and maintenance go into a paper ledger, income into Excel, and when the two don't match, finding the mistake “can take hours.”",
          ],
        },
        {
          label: "The business problem",
          text: "Tools exist, but they aren't built for these owners. Raja thought Tally looked too complicated to start with, and most of the expense apps I studied couldn't read a receipt or produce what an accountant files for GST. That left room for a simple app shaped around how small businesses actually file.",
        },
        {
          label: "Why it was worth solving",
          text: "Missed entries and wrong categories lead to inaccurate reports, and inaccurate GST records can mean penalties. Owners also lose time they'd rather spend running the business.",
        },
      ],
      mapping: [
        ["Typing receipts in by hand", "Fewer errors and less typing, by scanning receipts", "OCR is never 100% accurate"],
        ["Records scattered across paper and Excel, and receipts get lost", "Clear spending, with income and expenses in one place", "Owners who aren't tech-savvy"],
        ["A rush to prepare GST files", "Ready for GST, with an export shaped for the accountant", "Indian GST rules"],
        ["Small and regular costs forgotten or retyped each month", "Save time, with transactions that repeat on their own", "Solo concept project"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How one GST reminder becomes a file ready for the accountant",
      story: [
        {
          text: [
            "**Ravi**, a persona built from the interviews, runs a printing business. He has a month of receipts and a GST deadline.",
            "He scans each receipt, fixes a category and sets the monthly internet bill to repeat.",
            "Then he exports one file and sends it to his accountant.",
          ],
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Expenzo walkthrough. Ravi scans his receipts, fixes a category, sets a bill to repeat and exports a file for his accountant.",
        src: "/assets/videos/expenzo-walkthrough.mp4?v=2026-12-15",
        poster: "/assets/videos/expenzo-walkthrough.webp?v=2026-11-29b",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "From a pile of receipts to records an accountant can file",
      items: [
        {
          title: "A home that shows how this month is going at a glance",
          noticed: "Owners wanted to see money in and out at a glance, and most finance apps open on a summary card.",
          did: "Put total balance, this month's income and expense, and the latest transactions on home, with scanning in the middle of the bottom bar and a plus button to add income or an expense by hand.",
          why: "The most frequent job sits under the thumb, and the numbers that matter are the first thing on screen.",
          before: "Records spread across paper and Excel.",
          after: "Income, expense and recent activity on one screen.",
          media: exShot("Home, with this month's numbers and scanning in the middle of the bottom bar.", "home"),
        },
        {
          title: "Categories each business can create and colour",
          noticed: "Interviewees track costs like rent, materials and fuel their own way, and a fixed list never quite fits.",
          did: "Offered common categories in a sheet, plus a “+” to create one, with its own icon colour and a choice of expense or income.",
          why: "Reports only help when the buckets match how the owner thinks.",
          before: "Every printing cost filed under “Material”.",
          after: "“Printing Supply”, made in a few taps.",
          media: exRow("Choosing a category, creating one, and the expense saved with it.", ex("record-category-sheet", "Select category"), ex("add-category", "Add category"), ex("record-category", "Saved")),
        },
        {
          title: "Repeating bills, added once by week, month or year",
          noticed: "Utilities, wages, rent and internet come every month, and owners enter them again each time. Kumar asked for this directly.",
          did: "Added a repeat option to any transaction, by week, month or year, borrowing the idea from Zenmoney.",
          why: "Anything predictable shouldn't need typing twice.",
          before: "The same bill entered every month.",
          after: "Set once, logged automatically.",
          media: exRow("Picking a repeat interval for the internet bill.", ex("repeat-edit", "Edit expense"), ex("repeat-edit-sheet", "Repeat by week, month or year")),
        },
        {
          title: "Analytics with a weekly chart and real filters",
          noticed: "Testers wanted specific dates and categories, not just week, month or year.",
          did: "Gave the Analytic Report a weekly income and expense chart, a summary, month navigation on the right for the thumb, and a Filter page.",
          why: "Owners check by month for GST and by category to see where money goes.",
          before: "Fixed weekly, monthly or yearly lists.",
          after: "Dates, types and categories to filter by.",
          media: exRow("The Analytic Report and its Filter page.", ex("analytics", "Analytic Report"), ex("filter", "Filter")),
        },
        {
          title: "A way forward when a receipt won't scan",
          noticed: "OCR struggles with poor photos and handwriting, and Kalim had already given up on one inaccurate scanner.",
          did: "Designed a failure notification and pop-up with Add Manually or Retake Receipt, which opens the form with the receipt photo already attached.",
          why: "Trust comes from handling the misses well, not from promising there won't be any.",
          before: "A failed scan meant starting over.",
          after: "Add it by hand, receipt attached.",
          media: exRow("The failure notification, the choice, and the form with the receipt attached.", ex("failed-notified", "Failure notification"), ex("failed-popup", "Add manually or retake"), ex("record-empty", "Receipt attached")),
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "Generic or familiar, wait or keep going, three buttons or two, menu or screen",
      items: expenzoDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "A small system built for money on a phone",
      intro: "Expenzo didn't have a design system to start from, so I set up text styles, colours and components in Figma as the screens took shape.",
      levelsMedia: {
        caption: "",
        alt: "Expenzo's Figma library. The components, from the status bar, transaction row, buttons, category chip and balance card to the icon set and notification cards, and the text and colour styles beside them.",
        row: [
          { src: "/assets/expenzo/ds-components.webp?v=2026-12-14", size: [1400, 788], label: "Components" },
          { src: "/assets/expenzo/ds-styles.webp?v=2026-12-14", size: [1325, 788], label: "Text and colour styles" },
        ],
      },
      patterns: [
        { title: "Balance card", body: "Total balance with this month's income and expense, in the theme green." },
        { title: "Transaction row", body: "Category icon, name, party, amount and time, with green for money in and red for money out." },
        { title: "Input card", body: "A label above the value, used for every field in Record Expense and Export." },
        { title: "Notification cards", body: "Reminder, scan complete, scan failed and file exported, sharing one layout." },
      ],
      tokens: [
        { sample: "type", label: "Type", value: "Ten text styles, from 12px dates to a 24px total balance" },
        { sample: "color", label: "Colours", value: "Theme green, price green and red, and light category tints" },
        { sample: "icons", label: "Icons", value: "Outline icons, one tint per category" },
      ],
      note: {
        title: "Colour carries meaning",
        body: "Price green and red appear only on amounts, so they always mean money in or out. Abrar, a tester with no finance background, said that alone helped him understand what was coming in and going out.",
      },
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "From a guess about receipts to a tested prototype, one milestone at a time",
      steps: [
        {
          label: "Hypothesis",
          title: "Picking a problem, then sketching a first guess",
          body: "Out of 18 problem statements, I chose expense management for small businesses. My first hypothesis was a scan button that reads a receipt, saves it as an expense and exports a monthly Excel file for the auditor. I sketched it on paper, screen by screen.",
          details: [
            "Secondary research on small business finance left me with more questions than answers, and for a while the project stalled. Writing down a hypothesis turned that fog into specific questions I could go and answer.",
          ],
          media: exRow("Paper sketches of the first scan flow.", ex("sketch-00"), ex("sketch-02"), ex("sketch-04"), ex("sketch-06")),
        },
        {
          label: "Ambiguities",
          title: "Turning unknowns about GST into research questions",
          body: "Before designing further, I wrote down everything I didn't know about how small businesses keep their books and file GST, then answered each question through reading, the five apps and the interviews. Each answer ended up on screen.",
          bullets: [
            "**Should an expense tracker track income too?** Yes. Owners wanted money in and out in one place, so the app records both.",
            "**What does a GST filing report contain?** The invoice number, date, party, GST number and tax amounts, so the expense form asks for exactly those.",
            "**Why does 18% GST show up as 9% and 9%?** A sale inside the state splits into 9% central and 9% state tax, while one across states is a single 18%, so the form asks which applies.",
            "**Should a scan block the screen?** No. A month of receipts means many scans, so scanning runs in the background.",
            "**What if a receipt has no invoice or GST number?** Cash spends often have none, so those fields can stay empty.",
          ],
          media: exShot("The expense form with the tax type sheet open, where 18% GST splits into 9% central and 9% state.", "record-tax"),
        },
        {
          label: "Competitors",
          title: "Studying five expense apps for ideas and gaps",
          body: "I used [Bookipi](https://play.google.com/store/apps/details?id=expense.tracker.income.receipt.budget), [FinArt](https://play.google.com/store/apps/details?id=com.finart), [Zoho Expense](https://play.google.com/store/apps/details?id=com.zoho.expense), [Zenmoney](https://play.google.com/store/apps/details?id=ru.zenmoney.androidsub) and [Axio](https://play.google.com/store/apps/details?id=com.daamitt.walnut.app) as a business owner would, noting what each did well and what was missing.",
          details: [
            "Zoho Expense showed background scanning, Zenmoney repeat transactions, Bookipi tutorial videos after sign-up, and FinArt and Axio reading bank SMS. Only Zoho could scan receipts, and none of them exported a GST-ready file.",
          ],
          media: { caption: "", alt: "What each app offered, next to Expenzo.", src: "/assets/expenzo/competitors.webp?v=2026-12-08", size: [1910, 771] },
          moreMedia: { ...exRow("Two of the apps I studied, Zoho Expense and Bookipi.", ex("zoho", "Zoho Expense"), ex("bookipi", "Bookipi")), browser: false },
        },
        {
          label: "Interviews",
          title: "Interviewing five business owners about their books",
          body: "I started with a printing-company owner and then interviewed four more, an IT services owner, a valve manufacturer that exports 99% of its output, a 40-room hostel owner and a car travel operator.",
          details: [
            "Everyone mixed paper and Excel, and the bigger businesses added Tally. Manual entry, lost receipts and the monthly GST rush came up again and again.",
            "Not everyone wanted automation. Hareendran, the manufacturer, prefers manual entry because “it gives us more control over the data”. That pushed me to make every scan easy to review and correct.",
          ],
          bullets: [
            "**Kalim**, IT services. The scanning apps he tried “weren't very accurate” and fixing them “took almost as much time” as typing, so he'd only trust automation that is “reliable and accurate”.",
            "**Raja**, car travel. Tally “seems complicated”, finding a mismatch between his ledger and Excel “can take hours”, and he'd switch “if it's simple to use”.",
            "**Kumar**, hostel. Small daily costs slip through his notebook, so he asked for reminders and for monthly bills that repeat on their own.",
          ],
          media: { ...exShot("A real expense notebook and the Excel sheet sent to an auditor.", "ledger-excel"), wide: true },
        },
        {
          label: "First cut",
          title: "The first full version, built around filing day",
          body: "I designed the first high-fidelity screens around Ravi's filing-day journey, with research notes pinned next to each decision.",
          details: [
            "Home borrowed the balance card that Axio and Zoho Expense open with. Scanning moved from a floating button into the middle of the bottom bar, so it was always one tap away. The expense form copied the fields of the owners' ledgers, and the Analytic Report charted income against expense week by week.",
          ],
          media: exRow("Screens from the first cut.", ex("first-home", "Home"), ex("first-scanning", "Scanning"), ex("first-add", "Add transaction"), ex("first-analytics", "Analytics")),
        },
        {
          label: "Testing",
          title: "A self-review and three usability tests",
          body: "I reviewed the first cut against consistency, clarity and affordance, had a few peers review it, and gave three people a 14-step task to complete.",
          details: [
            "Abrar, with no finance background, didn't know where to start after logging in, which led to onboarding with tutorial videos. Ajay liked the B2B and B2C export and recurring transactions, and asked for bulk import from Excel. Kalim wanted Tally integration and automatic GST calculation.",
          ],
          bullets: [
            "The scan and home icons both looked active.",
            "Expense and Income as tabs was the wrong pattern.",
            "The icon picker for a new category had no signifier.",
            "Filters needed specific dates and categories, not just week, month or year.",
          ],
          media: exRow("Home before and after. The scan and home icons first shared one active colour.", ex("var-home-same", "Before"), ex("home", "After")),
        },
        {
          label: "Final",
          title: "Covering the moments around the main journey",
          body: "Beyond the main journey, the final prototype covers the moments around it.",
          details: [
            "A failed scan sends a notification and a pop-up to add the expense by hand or retake the photo, with the receipt already attached to the form. Income or an expense can be added by hand from the plus button, with a receipt from the camera or the phone's files. New users sign in with Google or Apple and get short tutorial videos on home.",
          ],
          media: exRow("Manual entry and the failed-scan path.", ex("manual-record", "Blank expense form"), ex("manual-attach", "Attaching a receipt"), ex("failed-popup", "When a scan fails")),
        },
        {
          label: "Next",
          title: "A concept, and what I would test next",
          body: "Expenzo was never built or released, so there are no usage numbers. What it shows is the research behind each choice and how testing changed the design.",
          details: [
            "Next I'd test whether owners trust a scan enough to skip checking every field, and whether the B2B and B2C groupings match how different accountants want their files.",
          ],
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "Where Expenzo could go after the prototype",
      intro: "These ideas came from interviews, testing and competitors, and were left out to keep the first version focused.",
      tag: "Next",
      items: [
        { title: "Reading bank SMS", body: "FinArt and Axio create transactions from bank messages. For owners whose SMS alerts are their record, that removes more typing." },
        { title: "Tally and Excel import", body: "Ajay asked for bulk import, and Kalim and Hareendran keep their books in Tally. Syncing with it meets them where they work." },
        { title: "Copy into the GST tool", body: "The government's offline GST tool accepts data pasted from Excel. A matching export would turn filing into a copy and paste." },
        { title: "Several people, one account", body: "Let an owner give staff access to add expenses while keeping control of sensitive numbers, as Zoho Books does." },
        { title: "Matching receipts to the ledger", body: "Check uploaded receipts against entries already in the ledger, and flag duplicates or amounts that don't match." },
        { title: "Working offline", body: "Record expenses without a connection and sync later, for owners on the road or with patchy internet." },
      ],
      media: [
        {
          caption: "",
          alt: "Reference screens for three of these ideas. The bank SMS permission in Axio and FinArt, the Copy and Paste Excel option in the government's GST offline tool, and inviting a staff member in Zoho Books.",
          row: [
            { src: "/assets/expenzo/future-sms.webp?v=2026-12-14", size: [540, 450], label: "Bank SMS in Axio and FinArt" },
            { src: "/assets/expenzo/future-gst.webp?v=2026-12-14", size: [900, 507], label: "Pasting from Excel in the GST tool" },
            { src: "/assets/expenzo/future-users.webp?v=2026-12-14", size: [540, 450], label: "Inviting staff in Zoho Books" },
          ],
        },
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What designing for paper-first businesses taught me",
      items: [
        { title: "Feeling stuck is part of the work.", body: "The stall after secondary research ended once I wrote down a hypothesis and turned it into questions." },
        { title: "Real records beat general research.", body: "One expense book and one auditor sheet told me more about the form than any article." },
        { title: "Ask what people use instead.", body: "When someone doesn't use an app, their notebook or spreadsheet is the real competitor." },
        { title: "Solve the important 80%.", body: "Testers suggested far more than one version could hold, so I fixed what blocked the main journey and logged the rest." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From typing every receipt to reviewing what the app read",
      intro: "Expenzo started as a guess that owners struggle with receipts. Interviews, five competitor apps and three usability tests turned it into a prototype that scans in the background, records expenses in the format accountants use, repeats regular bills and exports a file ready for GST.",
      before: "Paper ledgers, Excel sheets and a rush to type every bill in before the GST deadline",
      beforeStat: { value: "By hand", label: "Every receipt, every month" },
      after: "Scan, review, repeat and export in one app",
      stat: { value: "5", label: "Business owners whose records shaped the design" },
    },
  ],
};

export const caseStudies: CaseStudy[] = [superfansSocialFeed, cartAbandonment, modernCart, expenzo];

