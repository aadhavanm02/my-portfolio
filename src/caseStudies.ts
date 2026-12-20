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
  status?: "dropped" | "shipped" | "final";
  // Draws a browser window bar on top. Full desktop screenshots get one automatically.
  browser?: boolean;
  // Photos of paper sketches: keep them phone-sized, but never inside an iPhone frame.
  noDevice?: boolean;
  // Sets the image on a white card with padding, for photos and screenshots with their own edges.
  paper?: boolean;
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
  status?: "dropped" | "shipped" | "final";
  // Phone screens: keeps a row of tall screens to a comfortable width instead of filling the column.
  phone?: boolean;
  // Draws a browser window bar on top. Full desktop screenshots get one automatically.
  browser?: boolean;
  // Sets the image on a white card with padding.
  paper?: boolean;
};

export type CardItem = {
  title: string;
  body: string;
};

export type Stat = {
  value: string;
  label: string;
  /** A live listing; the whole metric card links to it. */
  href?: string;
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
  // The change told in three beats: what I noticed, what I did, and why I chose it.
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
    | { kind: "journey"; video?: MediaItem; lanes: JourneyLane[] }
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
    hook: "Every new feature wanted a spot in the top bar. The top bar had room for five.",
    before: [
      "The old plugin had three tabs. The new plan added Product Report, Email Logs, Integrations and Popup Templates. Give every report its own tab, and the top bar would be full before the next feature arrived.",
    ],
    turningIntro: "Finding a place for two reports was easy. The real test was where a third would go, and that ruled out most of my options.",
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
      "With the PM and developers, we picked the dropdown. Owners who check reports often pay for it with an extra click. In return, the bar stays short for everyone, and a new report can join the list without touching it.",
    ],
    next: [
      "I designed the Reports dropdown with Email Report and Product Report, with the same table layout in both so they feel like one place.",
    ],
    result: [
      "It shipped. The live top bar has five items, Dashboard, Follow Up Emails, Reports, Integrations and Settings.",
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
    hook: "I wanted a drawer, for consistency. The PM and developers wanted a full page. One cart's worth of data settled it.",
    before: [
      "Editing a follow-up email already opened in a drawer beside the list. Email Logs, the full story of one abandoned cart, needed a home too, and a drawer felt like the consistent answer.",
    ],
    turningIntro: "The PM and developers pushed back. This is a detailed report, not a quick edit. So I laid out everything one cart holds, and it didn't fit a drawer.",
    options: [
      {
        title: "A side drawer",
        body: "Consistent with the email editor, and the list stays in view.",
        dropped: "Email Logs holds a lot, from scheduled emails to billing and shipping addresses and the full order. A drawer has a narrow, fixed width, so the addresses can't sit side by side and the order table gets cramped.",
        badge: "My first proposal",
      },
      {
        title: "A full page",
        body: "Room for every detail, with addresses side by side and a full order table. The trade-off is leaving the list, and a different pattern from the email editor.",
        chosen: true,
      },
    ],
    reasoning: [
      "Seeing it all laid out, I agreed with them. It's worse for an owner checking several carts in a row, who leaves the list each time. But the drawer was too narrow to show even one cart clearly. Quick edits, like the follow-up emails, kept the drawer. The old plugin also used a full page here, so existing users would recognise it.",
    ],
    next: [
      "I redesigned Email Logs as a full page, with email details first, then billing and shipping side by side, then the order items with totals.",
    ],
    result: [
      "The full page shipped. Now I ask early whether a screen is a quick edit or a detailed read, because that decides the pattern more than consistency does.",
    ],
    media: [{ caption: "The drawer version, my first proposal.", status: "dropped", alt: "Email Log in a side drawer beside the list, with addresses, order items and scheduled emails.", ...ca("logs-drawer") }, { caption: "The full page version.", status: "shipped", alt: "Email Logs on a full page, with scheduled emails, billing and shipping, and order items.", ...ca("logs-full-page") }],
  },
  {
    title: "Why the dashboard chart always compares two numbers",
    hook: "A chart that changes when you click a card sounds clever. Would anyone know to click?",
    before: [
      "The old page had six number cards and no chart at all. Owners could see totals, but not whether recovery was getting better.",
    ],
    turningIntro: "The old page already had totals. What it couldn't answer was whether recovery was getting better, and that takes two lines side by side.",
    options: [
      {
        title: "One chart that switches with the cards",
        body: "Click any metric card and the chart shows that metric, so one chart covers everything.",
        dropped: "The interaction is hidden. Owners might never find it, or wonder why the chart changed.",
      },
      {
        title: "A fixed chart comparing two metrics",
        body: "Recoverable revenue and recovered revenue, always together. Less flexible, but it always shows what was at risk and what came back.",
        chosen: true,
      },
    ],
    reasoning: [
      "The gap between those two lines is the answer the old page was missing. It shouldn't depend on finding a hidden click. An owner who wants the trend of another metric loses out here. They still get its total on the cards, and changing the dates lets them compare periods.",
    ],
    next: [
      "I designed the chart with both lines, a legend, and a date picker that updates the cards and the chart together. I tried two dashboard versions, and the first, refined over a few rounds, became the final one.",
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
    hook: "No email, no recovery. But ask for it at every Add to Cart, and it starts to feel like a login wall.",
    before: [
      "The new popup asks for an email when a shopper adds to cart, so the store can follow up if they leave. A shopper who isn't logged in could see it again and again.",
    ],
    turningIntro: "Most carts are abandoned at checkout, and checkout asks for the email anyway. That made the popup an extra chance, not the only one.",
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
      "So skipping costs less than it seems. Still, two things pulled against each other, the emails a store collects and the shoppers who stay. Some owners want every email they can get, and others would rather not push. One fixed rule would fail one of them, so I made it the owner's choice, with an “Email Address Is Mandatory?” toggle. It starts off, because asking for an email shouldn't be forced on any store's shoppers by default.",
    ],
    next: [
      "When the toggle is off, the popup shows a “No thanks” link with editable text. The template list counts “No thanks” clicks, so store owners can see how many shoppers skip and decide for themselves.",
    ],
    result: [
      "It shipped with Popup Templates in Pro. Owners can turn the requirement on or off, and the “No thanks” count helps them judge.",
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
    hook: "Features people used were moving to Pro. I argued they should stay visible. The team chose to hide them.",
    before: [
      "The PM shared which features stayed Free and which moved to Pro. Some free users relied on features that were about to move. Nothing was decided yet about what they'd see the next time they opened settings.",
    ],
    turningIntro: "To an owner already using one of these features, a cleaner settings page would look like something had been taken away.",
    options: [
      {
        title: "Hide Pro features completely",
        body: "The free dashboard stays clean and simple. But an owner who used a feature last week opens settings and finds it gone.",
        chosen: true,
        badge: "Team's choice",
      },
      {
        title: "Show them locked, with a PRO badge and upgrade note",
        body: "The owner sees what moved and what Pro adds, without being blocked. The trade-off is a busier screen.",
        dropped: "The team chose a cleaner free dashboard, so Pro features stay hidden for now.",
        badge: "My proposal",
      },
    ],
    reasoning: [
      "A feature that stays visible but locked tells people exactly what upgrading gets them. I put that case to the PM and leadership, with designs for both.",
    ],
    next: [
      "I designed PRO badges, disabled fields with an inline “Upgrade now” note, an upgrade modal, and a Free vs Pro tab comparing every feature side by side.",
    ],
    result: [
      "The team kept the free version focused on free features, and the live plugin still works that way. New owners get simpler settings. Owners who lost a feature pay for that, so they were told through an in-app notification, the changelog, a top bar message and email.",
      "Hiding was possible because no part of these settings depended on the Pro features. In Cart Abandonment Recovery, some Pro sections had to stay on the dashboard, so there they're blurred with a PRO badge.",
      "I didn't win this one, but the decision was made with both options in full view, which is the part I own. Where to draw the line between Free and Pro is a business call.",
    ],
    media: [
      { ...mcShot("My proposal for General: a PRO badge and an inline “Upgrade now” note on each locked setting.", "general-pro"), status: "dropped" },
      mcShot("The upgrade modal, opened from a locked setting.", "upgrade-modal"),
      mcShot("The Free vs Pro tab, comparing every feature.", "free-vs-pro"),
    ],
  },
  {
    title: "Why I added product suggestions to the cart to keep shoppers browsing",
    hook: "A shopper opens an empty cart. It says “empty” and nothing else. That's a dead end at the best possible moment.",
    before: [
      "There was no next step from that message. And once items were added, the cart was just a list of what the shopper had picked.",
    ],
    turningIntro: "The answer came from the competitor review. [FunnelKit Cart](https://funnelkit.com/woocommerce-cart/) already used this space to suggest products.",
    options: [
      {
        title: "Keep the cart as a plain list",
        body: "Simple, nothing to distract from checkout.",
        dropped: "An empty cart leads nowhere, and a full cart misses the moment when the shopper is most ready to buy.",
      },
      {
        title: "Let the cart suggest products",
        body: "A shopper who opens the cart is still shopping, so a suggestion lets them keep going. The risk is clutter that pulls attention from checkout.",
        chosen: true,
      },
    ],
    reasoning: [
      "The store wanted bigger orders, and what we could hurt was checkout. A shopper still browsing gets something to explore. A shopper ready to pay gets one more thing to look past. For them, the suggestions sit below the items and show only one or two products.",
    ],
    next: [],
    nextList: [
      "**Empty cart:** “Your Cart Is Empty, Let's Fix That,” a featured product to add in one tap, and a Shop Now button.",
      "**Cart with items:** a small “You might also like” carousel below the items, showing one or two products as a style owners can pick.",
    ],
    result: [
      "The team agreed straight away, and both shipped. The popup cart uses the same suggestions, and owners can rewrite their titles in Text Label. Empty or full, the cart always has a next step now.",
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
    hook: "Every store got the same cart sliding in from the edge. Not every store wants its cart at the edge.",
    before: [
      "One slide-out panel for every store, whatever it sold and however its pages were laid out.",
    ],
    turningIntro: "The slide-out wasn't the only cart WooCommerce owners knew. [WooCommerce Fast Cart](https://barn2.com/woocommerce-cart/) already opened its cart in a lightbox, in the centre of the page.",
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
      "Neither is right for every store, so I proposed both, with the slide-out as the default. It works like the floating chat buttons people already know, where tapping an icon opens a panel. The popup suits stores that want the cart to have full attention. Its cost falls on shoppers, who lose sight of the page, so a store has to choose it.",
    ],
    next: [
      "I designed the full popup set, empty, empty with suggestions, and full in two item styles, each for desktop, tablet and mobile. On small screens the carousel drops from two products to one so the cards stay readable.",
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
    hook: "An owner picks a new colour, hates it, and can't remember the old one. So next time, they don't try.",
    before: [
      "Owners hold back on restyling when they're not sure they can undo it. A colour picked by mistake, or a width typed without knowing if it meant pixels or percent, could leave the cart looking wrong.",
    ],
    turningIntro: "The weak spot was the moment after a change. Once a new value went in, the old one was gone.",
    options: [
      {
        title: "Plain fields, like most settings pages",
        body: "Fewer things on screen, but no way back, and a bare number doesn't say what it measures.",
        dropped: "Owners would be left guessing, and many would leave Styling alone.",
      },
      {
        title: "A way back on every setting",
        body: "A reset beside each color, the default written under each number and the unit inside the field. A little more on screen, but every change can be undone.",
        chosen: true,
      },
    ],
    reasoning: [
      "It's a small detail, but a way back makes bold changes feel safe. The cost falls on owners who never change their minds, because every row now carries more. To keep it easy to scan, I grouped the tab into Colors, Icon Style, Width and Miscellaneous.",
    ],
    next: [
      "Every colour got a reset icon. Every number field shows its default below it, like “Default width: 450px”, with its unit inside the field. Fitting the unit in meant bending a ForceUI rule (see Design System).",
    ],
    result: [
      "It shipped with the Styling tab. Any colour or width is safe to try.",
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
  headline: "A cart recovery plugin that won back sales its 300K+ stores couldn't see",
  summary:
    "Cart Abandonment Recovery does quiet, useful work. When a shopper leaves at checkout, it sends a few timed emails and brings some of them back. But store owners couldn't see any of it. They opened the plugin to six totals on a plain page, with no chart and no way to tell which emails worked.",
  lead: [
    "In May 2025 I took it from three plain tabs to a full admin, as the only designer, with a PM and developers. A dashboard that shows what came back, reports owners can search and export, new channels beyond email, and a popup that asks shoppers for an email without turning Add to Cart into a login wall.",
    "Two months later it shipped to a plugin that today has 300K+ active installs ([CartFlows](https://cartflows.com/cart-abandonment), [WP Hive](https://wphive.com/plugins/woo-cart-abandonment-recovery)).",
  ],
  stats: [
    { value: "300K+", label: "Active installs" },
    { value: "2 months", label: "May to June 2025" },
    { value: "Designer", label: "With a PM and developers" },
    { value: "4.8 / 5", label: "Live on WordPress.org", href: "https://wordpress.org/plugins/woo-cart-abandonment-recovery/" },
  ],
  meta: [],
  hero: {
    caption: "The plugin's new admin, clicking through the dashboard, an email being edited, the follow up report, integrations and settings.",
    src: "/assets/videos/cart-abandonment-tour.mp4?v=2026-12-20",
    poster: "/assets/videos/cart-abandonment-tour.jpg?v=2026-12-20",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "A recovery plugin that hid its own results",
      story: [
        {
          text: [
            "A store owner opens the plugin to see how recovery is going. Six numbers look back. Is it getting better? Which email brought people back? There's no chart to say. Finding one shopper's cart means scrolling a table with no search, and nothing can be exported.",
            "Meanwhile, competing recovery plugins had dashboards and reports, and this one still looked like a WordPress settings page.",
          ],
        },
        {
          label: "What was at stake",
          text: "An owner who can't see which emails work leaves the defaults on and stops checking, so more sales slip away. And a plugin that hides its own results gives nobody a reason to keep it, let alone pay for Pro. Once recovered revenue is in view, the plugin proves its own value.",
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
      title: "How a forgotten checkout becomes a sale",
      story: [
        {
          text: "**Karthik** runs Leaf & Loom, a home decor store on WooCommerce, and **Rohan** is about to shop there. The video follows one abandoned cart from both sides. Karthik starts on the Dashboard, where six numbers and one chart show what's at risk and what came back. He sees which follow-up email brings shoppers back, opens it in a drawer to set its timing and a rule for who gets it, and keeps the email popup optional. Rohan adds a lamp, skips the popup and closes the tab at checkout. Thirty minutes later the reminder takes him back to his cart, and he buys. In the report, Karthik can open any cart to see the emails it got and every item in it.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Cart Abandonment Recovery walkthrough: Karthik sets up his store's recovery, then Rohan leaves and comes back.",
        src: "/assets/videos/cart-abandonment-walkthrough.mp4?v=2026-12-20",
        poster: "/assets/videos/cart-abandonment-walkthrough.webp?v=2026-12-17c",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "Five changes that show what came back and why",
      items: [
        {
          area: "Emails",
          title: "Emails that show which ones bring shoppers back",
          noticed: "Owners couldn't tell which email brought shoppers back, and editing one meant a long form on its own page.",
          did: "Sent count, open, click, conversion and unsubscribe rates sit beside each template. Editing opens in a drawer beside the list, with subject, body, timing, coupon, a test email and a simple rule builder.",
          why: "An owner should see which email does the most work without opening a report.",
          before: "Name, subject and timing, edited on a separate page.",
          after: "Results beside every template, edited in a drawer.",
          media: { ...caRow("The old Follow-Up Emails list vs the new list with sent, open, click, conversion and unsubscribe rates.", ca("old-email-list", "Before"), ca("email-list", "After")), caption: "" },
          highlights: ["Sent count", "Open and click rates", "Edit drawer", "Rule engine"],
        },
        {
          area: "Reports",
          title: "Reports to search, filter and export abandoned carts",
          noticed: "The old cart table had bulk actions and little else.",
          did: "The Email Report got search, a status filter, a date picker, Export, a country column, coloured status chips and row actions. A new Product Report shows which items are left behind and won back most.",
          before: "A cart table with bulk actions and little else.",
          why: "Owners come looking for one cart or one period, so the report starts with search and filters.",
          after: "Find, filter and export anything.",
          media: caShot("The Follow Up Reports table with search, the status filter open, a date picker and Export.", "email-report"),
          highlights: ["Search", "Status filter", "Export", "Status chips", "Row actions", "New Product Report"],
        },
        {
          area: "Settings",
          title: "Settings in six groups, each explained in one line",
          noticed: "Settings sat on one endless page, full of checkbox columns for roles and order statuses.",
          did: "A left sub-menu with six groups. Tracking became a toggle, checkbox columns became multi-select chips, and every setting got a card with a one-line explanation. Admin alerts, Recovery Report emails and GDPR are new.",
          before: "One long page of checkbox columns.",
          why: "A setting is easier to change when it says what it does.",
          after: "Six groups, one card per setting.",
          media: caShot("General settings, with a sub-menu by topic, one card per setting and a save confirmation.", "settings-general"),
          highlights: ["Six setting groups", "Chip multi-selects", "One card per setting", "Save confirmation", "New GDPR settings"],
        },
        {
          area: "Integrations",
          title: "SMS, WhatsApp and webhooks to reach beyond email",
          noticed: "Email was the only channel, and not every shopper reads their inbox.",
          did: "Integrations for Webhook, SMS, WhatsApp and OttoKit, each on its own page with an on and off toggle.",
          why: "A page per channel lets an owner turn one on without touching the rest.",
          before: "Email was the only channel.",
          after: "Four new channels, each with its own page.",
          media: { ...caRow("The Webhook page with its sub-menu, and the OttoKit page.", ca("integrations-webhook", "Webhook"), ca("integrations-ottokit", "OttoKit")), caption: "" },
          highlights: ["Webhook", "SMS", "WhatsApp", "OttoKit"],
        },
        {
          area: "Pro",
          title: "Pro features shown across five areas of the plugin",
          noticed: "Free users needed to see what Pro adds without losing anything they use.",
          did: "Where hiding a Pro feature would leave a hole in the layout, like a Dashboard card or a table column, it stays in place with a PRO badge and blurred numbers. Where nothing would break, it stays hidden.",
          why: "An upgrade makes the most sense beside the feature it unlocks, without blocking anything free.",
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
      title: "Four calls that put clarity over habit, every time",
      items: cartAbandonmentDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, a system I helped create",
      intro:
        "Cart Abandonment Recovery sits in the CartFlows family, next to ModernCart. Rebuilding it on ForceUI, Brainstorm Force's shared design system, means an owner moving between these plugins finds the same layout, controls and behaviour. ForceUI was the first design system I helped build.",
      story: [
        {
          label: "Why ForceUI existed",
          text: "When I joined Brainstorm Force, each plugin had its own design system, so every product looked and behaved a little differently. The team brought them together into ForceUI, which lives in Figma and as React code, so designers and developers work from the same parts.",
        },
        {
          label: "My part in creating it",
          text: [
            "I worked on the atoms and molecules with the other designers and designed several of those components myself, while they built the larger patterns and templates.",
            "One rule kept Figma and code in sync. Nobody changed a component alone. Every change went through a ticket, so the two never drifted apart.",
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
      title: "Planned up front, shipped in two phases",
      steps: [
        {
          label: "Research",
          title: "First, what were rivals doing that we weren't?",
          body: "Before any design, the team studied competing recovery plugins, including YITH Recover Abandoned Cart and VillaTheme, and I was part of it. We collected their screens on a references board in Figma.",
          media: caShot("Where the plugin started, the old email editor in a long WordPress form.", "old-editor"),
        },
        {
          label: "Feature list",
          title: "Then a feature list everyone signed",
          body: "Every idea from the research went into a shared sheet, and the PM, developers and I decided what made the cut. That list became my brief.",
          media: { ...caRow("Two features that made the list, new recovery channels and the email capture popup.", ca("integrations-webhook", "New channels"), ca("popups-list", "Email capture popup")), caption: "" },
        },
        {
          label: "Full design",
          title: "I designed the whole admin before a line was built",
          body: "Every page was designed before the build started, so all of them share one navigation, one layout and one set of ForceUI patterns. Then the team split the build into two phases.",
          media: caShot("The Dashboard, designed with the rest of the admin before the build began.", "dashboard-overview"),
        },
        {
          label: "Phase 1",
          title: "Phase one shipped the core admin",
          body: "Dashboard, Follow Up Emails with the rule builder and coupons, Reports, Integrations and Settings.",
          points: ["Dashboard", "Follow Up Emails", "Reports", "Integrations", "Settings"],
          media: { ...caRow("Phase 1 screens, the Follow Up Reports table and General settings.", ca("email-report-top", "Reports"), ca("settings-general", "Settings")), caption: "" },
        },
        {
          label: "Phase 2",
          title: "Phase two, and an editor I designed that didn't ship",
          body: "I designed popup editing inside the plugin, as a drawer with a live preview, text, colours and the “No thanks” option. Then the team decided to open popups in Spectra, Brainstorm Force's page builder, where owners can style every detail visually. The plugin kept the settings, rules and coupons.",
          details: [
            "I didn't expect it, but I didn't argue. Spectra already does visual editing well, and reusing it made the two plugins work together.",
          ],
          media: {
            ...caRow("My in-plugin popup editor beside the Spectra editor that shipped.", ca("popup-in-plugin", "My first version, in the plugin"), ca("spectra-editor", "Shipped, in Spectra")),
            caption: "",
          },
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What the new dashboard makes possible next",
      tag: "Next",
      items: [
        {
          title: "Guide the popup decision",
          body: "The popup already counts “No thanks” clicks. Showing how many of those shoppers still bought would tell store owners whether a mandatory email is worth it.",
        },
        {
          title: "Compare recovery by channel",
          body: "With email, SMS and WhatsApp all available, owners will want to know which channel brings shoppers back. Splitting recovered revenue by channel on the dashboard would answer that.",
        },
        {
          title: "Test with store owners",
          body: "There was no usability testing on this project. I'd start with the dashboard and the rule builder, where owners make the most decisions.",
        },
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What a plugin people rely on taught me",
      items: [
        {
          title: "I picked consistency, and the content disagreed",
          body: "I wanted Email Logs in a drawer to match the email editor. One cart's data didn't fit. Now I ask whether a screen is a quick edit or a detailed read first.",
        },
        {
          title: "My popup editor didn't ship, and that was right",
          body: "Spectra already did visual editing well. Reusing it was faster to build and better for owners than my version.",
        },
        {
          title: "The store's goal and the shopper's patience both count",
          body: "The optional email came from picturing a shopper seeing the same popup for the fifth time.",
        },
        {
          title: "Clever interactions hide things",
          body: "The chart works because it always shows what was at risk and what came back, no click needed.",
        },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From a settings page to a recovery dashboard",
      intro: "Store owners used to open the plugin to six numbers and a question. Now they open it to the answer, what was at risk, what came back and which emails did it. Everything shipped, to a plugin that today runs on 300K+ stores.",
      before: "Three plain tabs, six numbers with no chart, and no way to search or export a report",
      beforeStat: { value: "3 tabs", label: "Report, Follow-Up Emails, Settings" },
      after: "A dashboard, reports, logs, new channels and a Pro popup",
      stat: { value: "5", label: "New areas, from the dashboard to the popup" },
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
  headline: "A side cart I got ready to launch in one week, now running on 60K+ stores",
  summary:
    "In April 2025, ModernCart was a side cart for WooCommerce that worked. Shoppers could see and change their order from any page. But the design still had to be done, and launch was a week away.",
  lead: [
    "As the only designer, with a PM and developers, I had it ready on time. Then came the real work, a dashboard built around what store owners actually do, and a cart that suggests something instead of sitting empty.",
    "The hardest call came last. When ModernCart split into Free and Pro, features people used were about to disappear from their settings.",
  ],
  stats: [
    { value: "60K+", label: "Active installs" },
    { value: "3 months", label: "April to June 2025" },
    { value: "Only designer", label: "With a PM and developers" },
    { value: "4.9 / 5", label: "Live on WordPress.org", href: "https://wordpress.org/plugins/modern-cart/" },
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
      story: [
        {
          text: [
            "A store owner installs the plugin and goes looking for the floating cart icon. It's buried inside General, among settings that have nothing to do with it. A shopper opens the cart before adding anything and finds one line of text and nowhere to go. Add a few items, and it's just a list.",
            "WooCommerce's default cart sends shoppers to a separate page right when they're about to buy. Side carts fix that by opening where the shopper already is, and competitors were already selling them. [Brainstorm Force](https://brainstormforce.com/) wanted ModernCart in that market, and it had a week.",
          ],
        },
        {
          label: "What was at stake",
          text: "A cart owners can't set up stays on its defaults, or never gets switched on. Against side carts already on the market, a setup finished in minutes is what wins installs and good reviews.",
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
      title: "How shoppers add more without searching",
      story: [
        {
          text: "**Vikram** runs DNK, a clothing store on WooCommerce, and **Arjun** is about to shop there. The video shows the cart from both sides. Vikram sets it up tab by tab. The choices that matter most come first, every line shoppers read is already written for him, the cart icon gets a page of its own, and every colour has a reset. Arjun opens the cart and finds suggestions instead of an empty panel. As he adds items, a bar shows how close he is to free shipping. He sees every cost before he pays, applies a coupon and checks out with one button. Vikram never writes a line of code, and Arjun never hits a dead end.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "ModernCart walkthrough: Vikram sets up his store's cart, then Arjun shops with it.",
        src: "/assets/videos/modern-cart-walkthrough.mp4?v=2026-12-20",
        poster: "/assets/videos/modern-cart-walkthrough.webp?v=2026-12-17c",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "What made the cart feel finished for everyone",
      items: [
        {
          title: "Five tabs, each with one job for the store owner",
          noticed: "Owners had to hunt across tabs for basic settings.",
          did: "Five tabs with one job each, My Account, General, Text Label, Floating Cart Icon and Styling.",
          why: "With one job per tab, the name alone can tell an owner where to go.",
          before: "Settings scattered across tabs.",
          after: "Five tabs, one job each.",
          media: { caption: "", alt: "The dashboard tabs one after another, My Account, General, Text Label, Floating Cart Icon and Styling, each scrolled through.", src: "/assets/videos/modern-cart-tabs.mp4?v=2026-11-20c", size: [1546, 964] },
        },
        {
          title: "Every word in the cart editable to match the store",
          noticed: "The wording was fixed, so every cart sounded the same.",
          did: "Every word shoppers see is editable in Text Label, from the heading to the free shipping line, and every field starts filled in.",
          why: "With defaults filled in, an owner can edit one line and leave the rest.",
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
          did: "Its own tab, with position, hide when empty, preset icons and an upload for a brand's own icon.",
          why: "Something shoppers see this often deserves settings of its own.",
          before: "Buried inside General.",
          after: "Its own tab, with presets and custom upload.",
          media: mcShot("Position, hide when empty, and preset icons in their own tab.", "floating-icon-card"),
        },
        {
          title: "A tidier coupon field and an order summary with savings",
          noticed: "In a review, the CEO pointed out that my first “Got a Discount Code?” row didn't feel like applying anything. Shoppers also couldn't see what made up their total.",
          did: "The coupon became a link that opens into a field, and the active code shows as a removable tag. The summary lists shipping, tax, subtotal and savings.",
          why: "A total should explain itself before checkout, not after.",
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
      title: "Four calls on what to show and hide in the cart",
      items: modernCartDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, from atoms to templates",
      intro:
        "Every screen in ModernCart starts from ForceUI components, restyled in the shopper's cart to suit the storefront. In launch week that's what made one week enough. I swapped the old screens for ForceUI parts instead of designing from scratch. ModernCart uses all four of its levels.",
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
        body: "In Styling, number fields needed their unit (px, % or ms) inside the field. ForceUI's input didn't support that, so I broke the component to fit a small unit badge in. It shipped as plain text instead of a badge, but the unit still sits inside the field.",
      },
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "One week to launch, three months to improve",
      steps: [
        {
          label: "Week 1",
          title: "No time to redesign, so I made it feel finished",
          body: "A week isn't enough to start over. So I rebuilt the screens with ForceUI parts, then went through the developer build with the PM and logged 20 to 30 issues in a shared sheet, each with a screenshot and a note.",
          details: [
            "Developers fixed them while I prepared the assets they needed. The free version went live on schedule.",
          ],
          points: ["Launched on schedule"],
          media: mcShot("The General tab, rebuilt with ForceUI for launch.", "general-tab"),
        },
        {
          label: "After launch",
          title: "Then I became a customer of five competitors",
          body: "With ModernCart live, the question changed from “is it ready?” to “what should it do next?” The company bought licences for five competing cart plugins. I installed each on a demo site and set it up as a store owner would.",
          details: [
            "That review shaped most of what came next, from preset and custom cart icons to cart position, style options for the cart, header and summary, and product suggestions in the cart.",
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
          title: "The ideas became tickets, and the tickets shipped",
          body: "I shared the list with the team, the PM set the order, and I wrote a Jira ticket for each idea with its designs. The Figma file followed the same structure, one section per ticket. These shipped.",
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
          title: "No wireframes, on purpose",
          body: "ForceUI already had the pieces, so I designed in high fidelity from the start. Sketching boxes would have meant redrawing parts that existed. The cost was less room for wild ideas early, which is why the competitor review mattered so much.",
          media: mcRow(
            "A ForceUI component page, and a settings card built from those parts.",
            { src: "/assets/modern-cart/forceui/buttons.webp?v=2026-11-20", size: [440, 625], label: "ForceUI buttons", full: { src: "/assets/modern-cart/forceui/full-buttons.webp?v=2026-11-20", size: [1432, 1008], crop: [0.317, 0.0744, 0.3073, 0.62] } },
            mc("floating-icon-card", "Built from them"),
          ),
        },
        {
          label: "Assumptions",
          title: "What I assumed, because nobody tested it",
          body: "There were no interviews or usability tests, so three choices rest on assumptions. Shoppers who open the cart are still shopping. Owners want to change the cart's look and words without code. And a default shown beside a setting makes owners braver.",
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
      title: "What I'd test next, with 60K+ stores live",
      tag: "Next",
      items: [
        {
          title: "Do suggestions help or distract?",
          body: "Compare orders from carts with and without suggestions, to see whether they lift order size or slow checkout.",
        },
        {
          title: "Talk to store owners",
          body: "A few conversations about how owners set up the cart would test what the competitor review could only guess.",
        },
        {
          title: "Revisit the Free and Pro line",
          body: "With real upgrade numbers, the case for showing locked Pro features could be tested instead of argued.",
        },
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What shipping in one week taught me",
      items: [
        {
          title: "In launch week, my notes mattered as much as my screens",
          body: "Twenty to thirty clear issues, each with a screenshot, got more fixed in a week than any new design would have.",
        },
        {
          title: "I lost the Pro argument and still did my job",
          body: "My part was putting both options in full view. Where Free ends and Pro begins is the business's call.",
        },
        {
          title: "Knowing the system's rules told me when to bend one",
          body: "The unit inside the field was worth breaking a component for. Most things weren't.",
        },
        {
          title: "Competitors showed me what exists, not what owners need",
          body: "Next time I'd pair the review with even a few conversations with store owners.",
        },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From an unreleased build to a launched cart",
      intro: "ModernCart started as a working build that nobody had designed. A week later it was live. In the months after, it gained a dashboard built around tasks, a cart that always has a next step, and a second cart type. Today it runs on 60K+ stores.",
      before: "A working build nobody had designed for, with scattered settings, an empty cart that led nowhere and screens off the design system",
      beforeStat: { value: "0", label: "Stores, still unreleased" },
      after: "A task-based dashboard, a cart that suggests, and a second cart type",
      stat: { value: "60K+", label: "Active installs today" },
    },
  ],
};

// Built from the "Social Feed Case Study" doc. The brand and people in the walkthrough are made up.
const SF_VERSION = "2026-12-17";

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
    hook: "My first two dashboards made brands read about their videos instead of seeing them.",
    before: [
      "The shopper feed was done, and brands needed somewhere to run it. The Superfans dashboard already had a pattern everyone knew, the app builder, with a panel of blocks and a panel of properties. Reusing it was the safe start, so that's where I began.",
    ],
    turningIntro: "The table was my second miss, and it failed the same way as the first. Both treated videos as items to manage, when brands needed to watch them.",
    options: [
      {
        title: "Reuse the builder layout",
        body: "Consistent with the rest of the dashboard, so brands would feel at home.",
        dropped: "It was made for arranging blocks, not for browsing a stream of videos.",
      },
      {
        title: "A table of posts",
        body: "A clear list with rows for each post.",
        dropped: "Videos looked flat in rows, and nobody thinks of their feed as a spreadsheet.",
      },
      {
        title: "A visual layout inspired by short video apps",
        body: "One post at a time in a phone preview, with its details or comments beside it, plus a grid of thumbnails to scan. Less like the rest of the dashboard, but true to the content.",
        chosen: true,
      },
    ],
    reasoning: [
      "Consistency is a good default. Here the content had to win, so I went with the visual layout. Brands who know the builder have a new screen to learn, and a brand with many posts sees only one at a time. The grid is for them, with thumbnails to scan.",
    ],
    next: [
      "I designed the grid view and the single post view, and logged the change on the canvas as “Removed tabular layout to make it more visual.”",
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
    hook: "I had a cleaner idea for the post view. The release date had a better one.",
    before: [
      "Opening a post showed the video with its comments beside it. The only way to edit the post was a three-dot menu at the top of the comments.",
      "With a long thread beside it, that menu was easy to miss, and nothing said it was where the post could be changed. Editing had to be visible without losing the comments.",
    ],
    turningIntro: "The post view was already finished, and the release was days away. The question changed from which design was best to which one could ship on time.",
    options: [
      {
        title: "Tabs for Edit Post and Comments",
        body: "Two tabs above the panel, so editing is always one visible click away.",
        dropped: "It added a layer to a simple screen, and the comments disappeared while editing.",
      },
      {
        title: "A YouTube Shorts style view",
        body: "Just the video, with a menu beside it to edit the post and an icon to open comments. Clean, and the team liked it.",
        dropped: "It meant redoing a finished view a few days before release.",
        badge: "My proposal",
      },
      {
        title: "Improve the existing view",
        body: "Keep the layout, and give the post its own header above the comments, so the post's actions sit with the post instead of inside the comments.",
        chosen: true,
      },
    ],
    reasoning: [
      "I liked my proposal, but its gain could wait for a later release. So I fixed the view we had. Brands got the smaller improvement. Edit still sits in a menu, one click deeper than a tab, but that menu now belongs to the post and the comments stay in view.",
    ],
    next: [
      "I gave the post its own header, with its title, when it was posted, likes and comments, and a menu for Edit, Copy Post ID, Hide and Delete. I also sketched post metrics into the same header for later.",
    ],
    result: ["The header shipped on time, and editing now reads as part of the post. The metrics are in Future Scope."],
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
    hook: "I argued for one-click buttons. The PM argued for a labelled dropdown. The PM was right.",
    before: [
      "Once shoppers could post, someone had to decide what stays up. The rules settled into three. A severe report hides a comment at once. A comment that collects enough reports is hidden too. Everything else stays visible until the brand reviews it.",
      "So brands needed a fast way to decide, item by item, whether something stays up or comes down.",
    ],
    turningIntro: "The PM had two points I couldn't answer. My icons didn't say what they did, and my rows didn't show an item's current status.",
    options: [
      {
        title: "Tick and cross buttons",
        body: "A tick keeps the item up and marks it reviewed. A cross hides it. One click per item, fast for a long list.",
        dropped: "A tick could mean reviewed or visible, and the row never showed what state the item was in.",
        badge: "My proposal",
      },
      {
        title: "A dropdown",
        body: "Each choice written out in words. One extra click per item, and nothing to guess.",
        chosen: true,
        badge: "Team's choice",
      },
    ],
    reasoning: [
      "We went back and forth over several rounds. I was arguing for speed. The PM was arguing for clarity. A status dropdown fixed both problems. The extra click hurts brands with a long list of reports the most, so they can select several items and handle them at once.",
    ],
    next: ["I redesigned moderation around the dropdown."],
    nextList: [
      "A status dropdown on hover instead of buttons",
      "Two sections instead of three",
      "Report reasons as plain labels instead of colored tags, which pulled attention and needed a legend",
      "A button in the review popup that opens the post in the feed, so merchants can see the comments around it",
    ],
    result: [
      "The PM signed off the next day, and the dropdown shipped. Losing that argument made the design better, and I'd make the same trade again.",
    ],
    media: [
      sfRowBare("The first version with three tabs and colored tags, my tick and cross proposal, and the status dropdown that shipped.", sf("m-v1", "First version", "dropped"), sf("m-v2", "Tick and cross", "dropped"), sf("m-reported", "Status dropdown", "shipped")),
    ],
  },
  {
    title: "Why access controls became one dropdown per question",
    hook: "Three questions and three answers each. It took four versions in three weeks to make that look simple.",
    before: [
      "Brands needed to decide who can see the feed, who can post, and who can comment. Each question had the same three answers. Everyone, everyone except some customers, or only some customers, picked with customer tags.",
      "My first version gave every answer its own card. That made nine cards on one page, with tag pickers, notes and warnings opening inside them. Clear, but long, and the same words three times over.",
    ],
    turningIntro: "Three versions in, I could see the pattern. The dropdown kept the page short, the radio buttons kept the notes quiet, and no version did both.",
    options: [
      {
        title: "Radio cards",
        body: "Three cards per question, each with a description, and the tag picker opening inside the chosen card.",
        dropped: "Nine cards for three choices made a long, repetitive page.",
      },
      {
        title: "A dropdown with notes",
        body: "One dropdown per question, which made the page much shorter.",
        dropped: "The login note and the warning still sat under every question, three of each on screen.",
      },
      {
        title: "Inline radio buttons",
        body: "The three answers in one line, the login note in a tooltip and the warning as plain helper text.",
        dropped: "The notes were quiet now, but nine radio buttons were back.",
        badge: "My proposal",
      },
      {
        title: "A dropdown with a tag button, the final round",
        body: "One dropdown per question, an Add Customer Tag button under it, plain helper text, and the login note in a tooltip.",
        chosen: true,
      },
    ],
    reasoning: [
      "So the last version combined them, and each question now takes three lines. The cost is for first-time users, who don't see the three answers until they open the dropdown. The helper text under each question is there for them.",
    ],
    next: ["Then I designed what shoppers see for each setting, from full access to restricted posting, restricted comments, no access and a prompt to log in."],
    result: ["The final version shipped as Feed Access Controls in the dashboard."],
    media: [
      {
        ...sfRowBare(
          "Top left, radio cards. Top right, a dropdown with notes under every question. Bottom left, inline radio buttons with the note in a tooltip. Bottom right, the dropdown with an Add Customer Tag button that shipped.",
          sf("ac-v1", "Radio cards", "dropped"),
          sf("ac-v11", "Dropdown with notes", "dropped"),
          sf("ac-v20", "Inline radio buttons", "dropped"),
          sf("ac-v2", "Dropdown with tag button", "shipped"),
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
  headline: "A shopping video feed for brand apps, and the demo that signed 20+ brands",
  summary:
    "Brands pay Superfans every month for a shopping app of their own. But in January 2026, their shoppers were watching the brands' videos on Instagram, and opening the app only to check out.",
  lead: [
    "Social Feed brought those videos home. It's a short video feed inside each brand's app, where shoppers watch, buy and post their own videos, and the brand decides what stays up. I was the only designer, from the PM's spec to QA on the built app.",
    "Three months later both releases were designed, and the design had become the sales pitch. We showed it to more than 30 brands, each in its own branding, and more than 20 signed up.",
  ],
  stats: [
    { value: "3 months", label: "Both releases designed" },
    { value: "20+", label: "Brands signed up after the demo" },
    { value: "Only designer", label: "Spec to QA" },
    { value: "4.9 / 5", label: "Superfans, live on Shopify", href: "https://apps.shopify.com/vajro" },
  ],
  meta: [],
  hero: {
    caption: "The merchant's Social Feed dashboard, opening a post, importing from Instagram, reviewing a reported post and the feed settings.",
    src: "/assets/videos/superfans-tour.mp4?v=2026-12-20",
    poster: "/assets/videos/superfans-tour.jpg?v=2026-12-20",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "Brands' best videos lived outside their app",
      story: [
        {
          text: [
            "A shopper sees a new product in a brand's Instagram Reel and taps through. They either buy on Instagram or forget about it. Meanwhile the brand's own app sits on their phone, unopened until they're ready to pay.",
            "The brand had already made the video. Its app just had nowhere to show it, and brands had no time to make content twice. For Superfans that was a real risk, because a brand won't keep paying for an app shoppers only open to check out.",
          ],
        },
        {
          label: "What was at stake",
          text: "A shopper who watches on Instagram buys on Instagram's terms, or not at all. An app worth opening without a purchase in mind is an app worth paying for.",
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
      title: "How a brand's short video becomes a sale",
      story: [
        {
          text: "**Aditya** runs the shopping app for Thread & Care, a scrubs brand on Superfans, and **Karan** is a nurse who shops there. The video follows the feed from both sides. Aditya links Instagram and brings in two videos, adds a post of his own with a sweatshirt tagged, and decides who can view, post and comment. Karan finds the new Feed tab, answers a poll as he scrolls, and opens the sweatshirt from a video in one tap. He asks about sizing in the comments, later posts a video of his own from the product page, and reports a comment on it. Back in the dashboard, Aditya reviews what was reported and decides what stays up.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Social Feed walkthrough. Aditya fills the feed and sets who can take part, Karan watches, answers a poll, shops, comments, posts and reports a comment, and Aditya reviews what was reported.",
        src: "/assets/videos/superfans-walkthrough.mp4?v=2026-12-18",
        poster: "/assets/videos/superfans-walkthrough.webp?v=2026-12-17c",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "A feed shoppers can watch, shop and also post to",
      items: [
        {
          area: "App",
          title: "A vertical feed where shoppers watch, buy and answer",
          noticed: "Shoppers already knew how to scroll a vertical video feed. What they couldn't do was buy the thing in the video without leaving it.",
          did: "A Feed tab in the bottom bar opens a full-screen feed. Every post carries a product tag that opens the product page in one tap. Polls and This or That questions sit in the scroll like a video, so brands hear from shoppers without sending a survey.",
          why: "Keeping the familiar scroll leaves the product tag as the only new thing to learn.",
          after: "Watching, buying and answering in one feed.",
          highlights: ["Feed tab", "Product tag", "Polls", "This or That"],
          prototype: "sf-feed",
          media: sfRow("The feed with the Feed tab, and a product tag on a post.", sf("p-feed"), sf("u-posted")),
        },
        {
          area: "App",
          title: "Comments, with replies and reporting",
          noticed: "Comments are where a feed becomes a community, and also where it goes wrong first.",
          did: "Replies, editing, deleting with a confirmation, and an empty state. Shoppers and the brand can report a comment with a reason. A severe report, or enough reports, hides it at once. The brand decides on the rest. Anything opened from a notification is highlighted, with a back button.",
          why: "A brand will only open comments if it can step in when one goes wrong.",
          after: "A complete comments system, down to notifications.",
          highlights: ["Replies", "Edit and delete", "Report with reason", "Brand decides"],
          media: sfRowBare("The comments sheet, reporting with a reason, the confirmation and deleting a comment.", sf("p-comments"), sf("p-report"), sf("p-report2"), sf("p-delete")),
        },
        {
          area: "Posting",
          title: "Shoppers post from the feed or a product page",
          noticed: "The best moment to post about a product is while you're looking at it.",
          did: "Pick a photo or video, write a caption, tag up to five products and share. The post waits for the brand's approval, and the shopper sees every step after that, from under review to rejected, published or failed. A feed icon on the product page starts a post with that product already tagged.",
          why: "Waiting for approval with no status feels like the post got lost.",
          after: "A full posting flow, also one tap away on the product page.",
          highlights: ["Pick media", "Caption", "Tag products", "Under review"],
          media: sfRowBare("Picking media, writing a caption, tagging products, and the post under review.", sf("u-picker"), sf("u-caption"), sf("u-multi"), sf("u-review")),
        },
        {
          area: "Dashboard",
          title: "Brand posts, from scratch or from Instagram",
          noticed: "Brands already had the videos. They shouldn't have to make them twice.",
          did: "Link Instagram and import several posts at once, from the brand's own posts or posts it's tagged in. Brands can also make a new post, with a phone preview that fills in as they go.",
          why: "Importing what a brand already has is quicker than filling an empty feed by hand.",
          after: "New posts with a live preview, or existing Instagram videos in a few clicks.",
          highlights: ["Live preview", "Redirection", "Instagram import", "Multi-select"],
          media: sfRowBare("Connecting the brand's Instagram account, then picking posts to import.", sf("d-link"), sf("d-import")),
        },
        {
          area: "Moderation",
          title: "One list for everything shoppers report",
          noticed: "Once shoppers could post, brands needed to handle reports without watching the feed all day.",
          did: "One list of every reported post and comment, with the number of reports, the reason and the date. A status dropdown keeps an item up or hides it, and reviewed items move to their own tab. Multi-select handles several at once, and a review popup opens the post with the comments around it.",
          why: "Every report needs a decision, so the reason and the action sit in the same row.",
          after: "One place to review everything reported, with a clear decision for each item.",
          highlights: ["Status dropdown", "Reviewed tab", "Multi-select", "Review popup"],
          media: sfRowBare("The Reported tab with its status dropdown, and reviewing a reported post.", sf("m-reported"), sf("m-review")),
        },
        {
          area: "Access",
          title: "Who can view, post and comment",
          noticed: "Some brands want the feed open to everyone, others only to certain customers.",
          did: "Brands choose who can view, who can post and who can comment. Each can be open to everyone, closed to some customers, or open only to some, picked with customer tags. Shoppers who are left out see a clear message instead of a missing button.",
          why: "Three separate questions let a brand open viewing without opening posting.",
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
      title: "Four calls where my first idea lost the argument",
      items: superfansDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "On Supernova, the design system I built",
      intro:
        "The Superfans dashboard runs on Supernova, which I built alone, from colours, type and spacing to around 1,500 components and variants across 18 component pages. Social Feed's dashboard started from its parts.",
      story: [
        {
          label: "What's inside",
          text: [
            "Gray, brand, error, warning and success colour scales, with gray in light and dark modes and every swatch marked with its AA or AAA contrast. A Figtree type scale from 12px to 72px with 88 text styles, an 18-step spacing scale and seven shadow levels.",
            "On top of these sit the components, from buttons, inputs, toggles and checkboxes to tables, date pickers, modals, tabs and file upload, plus the Superfans sidebar and top navigation. Buttons alone have 437 variants across four sizes, five styles, icon positions, a destructive version and four states.",
          ],
        },
        {
          label: "What Social Feed added",
          text: "Social Feed needed parts Supernova didn't have yet. Each one became a component with a variant for every state, so developers built a state once and reused it across the feed, posting and the dashboard.",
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
        { title: "Feed blocks", body: "Video posts, image carousels, polls and This or That questions, each sized to fill one slot in the feed." },
        { title: "Comments", body: "A comment, its replies, likes and actions, plus the reported state brands see in the dashboard." },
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
      title: "Two releases, and a design that sold itself",
      intro:
        "Social Feed came in two releases. The first gave brands a feed of their own. The second let shoppers post into it. Here's how it went, from the spec to the demos to QA.",
      steps: [
        {
          label: "The spec",
          title: "It started with the PM's spec",
          body: "The idea came from Instagram Reels and TikTok, where brands show products inside a stream of videos. The spec split the work in two. Release one was a feed run by the brand, with Instagram imports, likes, comments and reporting. Release two let shoppers post, with the moderation that brings.",
          details: ["It also set the rules every screen had to live with, vertical 9:16 media, videos of 3 to 60 seconds and a 500-character comment limit."],
          media: { ...sfRow("Release one, the brand's feed, and release two, shoppers posting.", sf("p-feed", "Release 1, brand feed"), sf("u-picker", "Release 2, shoppers post")), caption: "" },
        },
        {
          label: "Competitors",
          title: "Everyone let brands post. Nobody let shoppers",
          body: "Shoppable video was everywhere, but always one-way. Tapcart, the closest app platform, adds a “For You” video feed through Tolstoy. Videowise and Firework put shoppable videos on the web store and import Instagram and TikTok clips. Yotpo shows customer photos the brand picks, mostly sent in with reviews.",
          details: ["None of them let shoppers post or comment inside the brand's own app. Instagram and TikTok do, but there the platform owns the community, not the brand. That gap became the direction, a feed where shoppers take part and the brand stays in control."],
          media: { ...sfShot("What each competitor offered, next to what Social Feed set out to build.", "competitors"), caption: "" },
        },
        {
          label: "Shopper feed",
          title: "The shopper feed came first",
          body: "The app is what shoppers see and what brands buy, so I started there. First the full-screen feed, then everything that sits on top of a video, the product tag, likes, comments, the caption and the Feed tab.",
          details: ["The feed went through three versions before it was ready for development. Along the way the comments sheet got bigger like buttons, the shopper's own avatar beside the input and an (Edited) label, and lost its separate send button."],
          media: { ...sfRow("The feed, and the first comments sheet next to the shipped one.", sf("p-feed", "Feed"), sf("c-v1", "Comments, first version"), sf("p-comments", "Comments, shipped")), caption: "" },
        },
        {
          label: "Dashboard",
          title: "Then the dashboard, and my first wrong turn",
          body: "Brands needed a place to run their feed. My first layout reused the app builder and my second was a table. Both made brands read about their videos instead of seeing them, so the third, a phone preview with the details beside it, is the one that shipped (Decision 01).",
          details: ["From there it grew into comments, the grid view, Instagram import with multi-select, post settings, and loading and error states for uploads."],
          media: { ...sfRow("The single post view, and importing posts from Instagram.", sf("d-header", "Post view"), sf("d-import", "Instagram import")), caption: "" },
        },
        {
          label: "Shoppers posting",
          title: "Release two handed the camera to shoppers",
          body: "Shoppers could now post from the feed or a product page. My first picker had separate video and photo pickers, crops for three ratios and one tagged product. It ended as one picker for both, vertical media only, and up to five tagged products.",
          details: ["I also covered what goes wrong, like files that are too large or the wrong type, and every state after sharing."],
          media: { ...sfRow("The first picker next to the final one, and the post under review.", sf("u-v1", "First version"), sf("u-picker", "Final picker"), sf("u-review", "Under review")), caption: "" },
        },
        {
          label: "Moderation",
          title: "Giving shoppers a voice meant giving brands control",
          body: "My first moderation screen had three tabs and coloured tags for each reason. After the rules changed and a debate I lost, it became two tabs with a status dropdown on each row (Decision 03).",
          details: ["Feed settings and access controls came last. Access controls took four versions in three weeks, more than any other screen (Decision 04)."],
          media: { ...sfRow("Reviewing posts and the feed settings.", sf("m-review", "Review"), sf("m-settings", "Feed settings")), caption: "" },
        },
        {
          label: "Brand prototypes",
          title: "The design became the sales pitch",
          body: "Then the designs left the design team. For each brand we pitched, I made a Figma prototype in that brand's own colours, with its logo and videos from its own Instagram. The owner saw their app with a feed in it before a line of code existed.",
          details: ["The first 5 to 10 demos showed brands wanted it, so development started while the demos went on. We showed it to more than 30 brands. More than 20 signed up."],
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
          title: "Then I checked every screen they built",
          body: "Every round was reviewed with the design team, the PM and the CEO, and logged as a version on the canvas. Once each area was built, I compared it with the designs and logged every issue with a screenshot and the matching design. Most were small, spacing, alignment and states that didn't match, but they're what makes it feel finished.",
          media: { ...sfShot("The design QA sheet, each issue next to its design.", "qa"), caption: "", browser: false },
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What would help the feed grow next",
      tag: "Next",
      items: [
        {
          title: "Introducing the feed to shoppers",
          body: "A swipe-up hint, an “Introducing Social Feed” sheet and a feed section on the product page are designed and not live yet. Light hints where shoppers already are, instead of a tutorial.",
        },
        {
          title: "Post metrics for brands",
          body: "Click-through rate, unique views, likes and comments in the post header, so brands see which videos actually lead to sales.",
        },
        {
          title: "More ways to take part",
          body: "Order ratings and open questions as new blocks in the feed, so brands hear more from shoppers.",
        },
      ],
      media: [
        sfRowBare("The onboarding designs waiting to ship, the swipe-up hint, the intro sheet and the feed section on the product page.", sf("o-swipe"), sf("o-sheet"), sf("o-pdp")),
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What a social feature for brands taught me",
      items: [
        { title: "I reached for the familiar layout first", body: "Two dashboards in, I saw that videos need to be seen, not listed. Now I ask what the content is before I pick a pattern." },
        { title: "A better idea can wait for the next release", body: "My cleaner post view would have cost the release date. The small fix shipped on time, and the bigger idea is still on the list." },
        { title: "Letting shoppers speak means giving brands control", body: "Shopper posting only worked because brands could review it. Every open door needed a lock beside it." },
        { title: "I lost the moderation argument, and the design got better", body: "I was arguing for speed. The PM was arguing for clarity, and was right. I'd rather lose an argument than ship a guess." },
        { title: "Handoff isn't the end", body: "Checking the built app caught the small mismatches that make a feature feel unfinished." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "A feed 20+ brands signed up for after the demo",
      intro: "Brand apps used to be a checkout. Now they have a feed shoppers can watch, buy from, talk in and post to, with the brand in control of all of it. And the design did one more job nobody planned for. It sold the feature.",
      before: "Brand apps built only for buying, with no place for video, shopper posts or a community",
      beforeStat: { value: "0", label: "Videos inside the app" },
      after: "Videos to shop, comments, shopper posts and the controls to keep it safe, and 20+ brands signed",
      stat: { value: "20+", label: "Brands signed up after the demo" },
    },
  ],
};


// ---------- Expenzo screenshots ----------
// Exported from the project's Figma file at 2x. Bump when replaced.
const EX_VERSION = "2026-12-16";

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
  "sketch-06": [453, 854], "sketch-08": [453, 854], "sketch-10": [453, 854], "ledger-excel": [1620, 480], zoho: [833, 579],
  bookipi: [833, 579], "ledger-stack": [1000, 1190], "record-tax": [784, 1700], "manual-attach": [784, 1700],
  "record-category-sheet": [784, 1700], "repeat-edit-sheet": [784, 1700], "analytics-menu": [784, 1700],
} satisfies Record<string, [number, number]>;

type ExShot = keyof typeof exSizes;

const ex = (name: ExShot, label?: string, status?: MediaFrame["status"]): MediaFrame => ({ src: `/assets/expenzo/${name}.webp?v=${EX_VERSION}`, size: exSizes[name], label, status, noDevice: name.startsWith("sketch-") });
const isPhone = (size: [number, number]) => size[1] > size[0] * 1.6;
const exShot = (alt: string, name: ExShot): MediaItem => ({ caption: "", alt, src: ex(name).src, size: exSizes[name], phone: isPhone(exSizes[name]) });
const exRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row, phone: row.some((f) => isPhone(f.size)) });

const expenzoDecisions: DecisionItem[] = [
  {
    title: "Why the expense form copies the ledgers owners already keep",
    hook: "Articles told me what businesses should track. A handwritten ledger told me what they actually write down.",
    before: [
      "My early expense form had a name, an amount and a category. Reading about small businesses was too broad to say which fields mattered for GST.",
    ],
    turningIntro: "The owner of a 10-person printing company showed me his handwritten expense book and the Excel sheet he sends his auditor. The fields were already there.",
    options: [
      {
        title: "A generic expense form",
        body: "Quick to fill and familiar from personal finance apps.",
        dropped: "It missed what accountants need for GST, like invoice number, GST number, merchant and tax split.",
      },
      {
        title: "Fields taken from real records",
        body: "Match the columns in owners' notebooks and the sheets they send their auditors.",
        chosen: true,
      },
    ],
    reasoning: [
      "Four more owners kept their books the same way, so I trusted their columns over a generic form. The form is longer because of it, which is a burden for a small cash spend with no invoice. Those fields can stay empty, and a scan fills in the ones it can read.",
    ],
    next: [
      "Record Expense follows that format, with date, time, name, invoice or reference number, GST number, merchant, category, amount and tax type. The tax field asks one question owners already know. Within a state, 18% GST splits into 9% central and 9% state tax, while sales across states are a single 18%.",
    ],
    result: [
      "An owner can check a scanned receipt against the same columns they already know, and the export lines up with what the accountant expects.",
    ],
    media: [
      { ...exRow("A real expense notebook and the sales sheet sent to the auditor, next to the Record Expense form and the tax type choice they shaped.", { ...ex("ledger-stack", "Notebook and auditor sheet"), paper: true }, ex("record", "Record Expense"), ex("record-tax", "Choosing the tax type")), phone: false, wide: true },
    ],
  },
  {
    title: "Why scanning runs in the background instead of holding the screen",
    hook: "An owner has a month of receipts to get through. Should they stare at a progress bar for every one?",
    before: [
      "In my first flow, a scan held the screen with a pop-up until the receipt was read. Checking on a scan meant opening a separate page, and failed scans sat in their own list.",
    ],
    turningIntro: "Zoho Expense lets people keep using the app while a receipt is read. That settled whether scanning should block the screen.",
    options: [
      {
        title: "Wait on the scanning pop-up",
        body: "Simple to build and easy to follow, one receipt at a time.",
        dropped: "With a stack of bills, waiting on every scan turns automation back into a chore.",
      },
      {
        title: "Two status rows and a status page",
        body: "“Receipts Being Scanned” and “Scan Receipt Failed” on All Transactions, each opening its own page.",
        dropped: "Two rows for one job, and a whole page just to learn whether a scan worked.",
      },
      {
        title: "Scan in the background, then notify",
        body: "One “Receipt Scan Status” row, a notification when reading finishes, and a tap straight into the filled-in expense.",
        chosen: true,
      },
    ],
    reasoning: [
      "Merging the rows and adding a notification removed the trip to a status page.",
      "But reading a receipt is a guess, and it can be wrong. So a finished scan never saves on its own. It opens Record Expense with every field filled in, and the owner checks it before it counts. That costs a moment on every receipt, even the ones read correctly. I kept it because a wrong GST record can mean a penalty.",
    ],
    next: [
      "I merged both statuses into one row, added a notification for when a scan finishes or fails, and sent finished scans straight to Record Expense.",
    ],
    result: [
      "Scan, keep going, and review each receipt when it's ready.",
    ],
    media: [
      exRow(
        "First, two status rows and a page for checking a scan. Finally, one status row and a notification when the scan is read.",
        ex("first-two-status", "Two status rows", "dropped"),
        ex("first-being-scanned", "A status page", "dropped"),
        ex("scan-status", "One status row", "final"),
        ex("scan-done", "Notified when done", "final"),
      ),
    ],
  },
  {
    title: "Why the scanning pop-up lost its “Add Manually” button",
    hook: "Three buttons on a pop-up that only needs to say “please wait”. The business owners testing it couldn't tell what one of them did.",
    before: [
      "Following Zoho Expense, my first scanning pop-up offered Wait for Autoscan, Add Manually and Delete Receipt. Scans can misread poor photos and handwriting, so a manual route felt necessary.",
    ],
    turningIntro: "The owners testing it couldn't tell whether Add Manually stopped the scan or saved the receipt.",
    options: [
      {
        title: "Wait, Add Manually and Delete",
        body: "Every route is available at once.",
        dropped: "One button confused people, and typing isn't needed while a scan might still work.",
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
      "The manual route didn't disappear. It moved to the moment it matters, when a scan fails, with the receipt photo already attached to the empty form. Owners who would rather type lose a shortcut here. For them, the plus button on home still adds an expense by hand.",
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
        ex("scanning", "While scanning", "final"),
        ex("failed-popup", "When a scan fails", "final"),
      ),
    ],
  },
  {
    title: "Why exporting got its own screen instead of a menu item",
    hook: "An export behind three dots gives you a file. GST filing needs the right file.",
    before: [
      "In my first version, the Analytic Report had a three-dot menu with Share, Export as PDF and Export as XLS, and analytics only listed data by week, month or year.",
    ],
    turningIntro: "My self-review asked whether anyone would find the menu at all. The owners who tested the prototype asked for specific dates and categories.",
    options: [
      {
        title: "Export from a three-dot menu",
        body: "Fast, and out of the way.",
        dropped: "Easy to miss, with no way to pick dates or transaction types.",
      },
      {
        title: "A dedicated Export screen",
        body: "Pick a date range, Expense, Income or Both, the B2B and B2C groupings, and Excel or PDF.",
        chosen: true,
      },
    ],
    reasoning: [
      "GST runs on monthly deadlines, and an accountant needs purchases and sales split the way the return is filed. Zoho Books groups its reports by sales and expenses, which suggested the categories. The same thinking went into a new Filter page. An owner who only wants a quick file now has more to choose. I accepted that, because a file with the wrong dates is no use for GST.",
    ],
    next: [
      "Export moved to an icon on the Analytic Report that opens the Export screen, with a notification when the file is ready. The Filter page got transaction type, B2B and B2C groupings and categories.",
    ],
    result: [
      "One of the owners who tested it singled out the B2B and B2C filter and the Excel or PDF export as what made tax reporting easier.",
    ],
    media: [
      exRow(
        "Exporting from a three-dot menu, then the final Export screen and the Filter page.",
        ex("analytics-menu", "Three-dot menu", "dropped"),
        ex("export", "Export screen", "final"),
        ex("filter", "Filter page", "final"),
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
  image: "/assets/expenzo/card.webp?v=2026-12-16",
  previewScreens: ["home", "scan-done", "record", "analytics"].map((name) => `/assets/expenzo/${name}.webp?v=2026-11-22b`),
  imageClass: "project-image--expenzo",
  headline: "An expense tracker for owners who spend the end of every month typing bills into Excel",
  summary:
    "Every month, small business owners in India do the same thing before the GST deadline. They sit with a pile of receipts, a notebook and a spreadsheet, and type it all in. Expenzo is a concept app that reads the receipt for them, fills in the GST details, and exports a file ready for the accountant.",
  lead: [
    "I designed it on my own over three months in 2024, from picking the problem out of 18 options to a tested prototype. I interviewed five owners, studied five competing apps and tested the first version with three of those owners.",
    "The twist was trust. The owners who need automation most trust it least. One had tried scanning apps and found fixing their mistakes took as long as typing. So the hardest question wasn't how to scan. It was how much of the scanning to show.",
  ],
  stats: [
    { value: "Concept", label: "Self-initiated, not shipped" },
    { value: "3 months", label: "Sep to Nov 2024" },
    { value: "5 owners", label: "Interviewed for research" },
    { value: "Designer", label: "Solo, research to prototype" },
  ],
  meta: [],
  hero: {
    caption: "Four Expenzo screens, left to right. A receipt is photographed, scanned, saved as an expense and exported.",
    src: "/assets/videos/expenzo-tour.mp4?v=2026-12-20",
    poster: "/assets/videos/expenzo-tour.jpg?v=2026-12-20",
    browser: false,
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "Bookkeeping in notebooks and a monthly rush",
      story: [
        {
          text: [
            "An IT services owner enters every expense twice, once in Excel and once in Tally. For GST, he said, “it's often a rush at the end of the month to organize everything properly and submit it on time.”",
            "A travel operator with eight cars writes fuel and repairs in a paper ledger and income in Excel. When the two don't match, finding the mistake “can take hours.”",
            "The tools exist. Tally looked too complicated to start with, and most expense apps I studied couldn't read a receipt or produce what an accountant files for GST.",
          ],
        },
        {
          label: "What was at stake",
          text: "Missed entries and wrong categories make wrong reports, and wrong GST records can mean penalties. And every hour of typing is an hour not spent running the business.",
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
      title: "How a GST reminder becomes a ready file",
      story: [
        {
          text: "**Ravi** is a persona built from the interviews. He runs a small printing business, and every month he types his receipts into a notebook and an Excel sheet. The video follows his GST day in Expenzo. He scans each receipt from the middle of the bottom bar and keeps going while it's read in the background. A notification opens the expense already filled in, down to the GST details. He creates a Printing Supply category, sets the monthly internet bill to repeat, checks the month in Analytics, and exports one file for his accountant, without typing a single bill by hand.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Expenzo walkthrough. Ravi scans his receipts, fixes a category, sets a bill to repeat and exports a file for his accountant.",
        src: "/assets/videos/expenzo-walkthrough.mp4?v=2026-12-18",
        poster: "/assets/videos/expenzo-walkthrough.webp?v=2026-12-17c",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "Five screens that replace the notebook and Excel",
      items: [
        {
          title: "A home that shows how this month is going at a glance",
          noticed: "Owners wanted money in and out at a glance.",
          did: "Total balance, this month's income and expense, and the latest transactions on home. Scanning sits in the middle of the bottom bar, and a plus button adds income or an expense by hand.",
          why: "Scanning is the job owners repeat most, so it sits under the thumb.",
          before: "Records spread across paper and Excel.",
          after: "Income, expense and recent activity on one screen.",
          media: exShot("Home, with this month's numbers and scanning in the middle of the bottom bar.", "home"),
        },
        {
          title: "Categories each business can create and colour",
          noticed: "Every owner I met sorted costs like rent, materials and fuel their own way. A fixed list never quite fits.",
          did: "Common categories in a sheet, plus a “+” to make a new one, with its own colour, as expense or income.",
          why: "Reports only help when the buckets match how the owner thinks.",
          before: "Every printing cost filed under “Material”.",
          after: "“Printing Supply”, made in a few taps.",
          media: exRow("Choosing a category, creating one, and the expense saved with it.", ex("record-category-sheet", "Select category"), ex("add-category", "Add category"), ex("record-category", "Saved")),
        },
        {
          title: "Repeating bills, added once by week, month or year",
          noticed: "Utilities, wages, rent and internet come every month, and owners type them again every time. The hostel owner asked for this directly.",
          did: "Any transaction can repeat by week, month or year, an idea borrowed from Zenmoney.",
          why: "Anything predictable shouldn't need typing twice.",
          before: "The same bill entered every month.",
          after: "Set once, logged automatically.",
          media: exRow("Picking a repeat interval for the internet bill.", ex("repeat-edit", "Edit expense"), ex("repeat-edit-sheet", "Repeat by week, month or year")),
        },
        {
          title: "Analytics with a weekly chart and real filters",
          noticed: "The business owners who tested the prototype wanted specific dates and categories, not just week, month or year.",
          did: "A weekly income and expense chart, a summary, month navigation on the right for the thumb, and a Filter page.",
          why: "Accountants ask about a period or a category, so the filters match those questions.",
          before: "Fixed weekly, monthly or yearly lists.",
          after: "Dates, types and categories to filter by.",
          media: exRow("The Analytic Report and its Filter page.", ex("analytics", "Analytic Report"), ex("filter", "Filter")),
        },
        {
          title: "A way forward when a receipt won't scan",
          noticed: "Scans struggle with poor photos and handwriting, and one owner had already given up on a scanner that got things wrong.",
          did: "A failure notification and a pop-up with Add Manually or Retake Receipt. Adding manually opens the form with the receipt photo already attached.",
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
      title: "Four calls, from a paper ledger to an export screen",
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
      ],
      tokens: [
        { sample: "type", label: "Type", value: "Ten text styles, from 12px dates to a 24px total balance" },
        { sample: "color", label: "Colours", value: "Theme green, price green and red, and light category tints" },
        { sample: "icons", label: "Icons", value: "Outline icons, one tint per category" },
      ],
      note: {
        title: "Colour carries meaning",
        body: "Price green and red appear only on amounts, so they always mean money in or out. A business owner with no finance background said that alone helped him see what was coming in and going out.",
      },
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "From a guess about receipts to a prototype",
      steps: [
        {
          label: "Hypothesis",
          title: "It started with a guess, and then I got stuck",
          body: "Out of 18 problem statements, I picked expense management for small businesses. My first guess was a scan button that reads a receipt, saves it and exports a monthly Excel file for the auditor. I sketched it on paper, screen by screen.",
          details: [
            "Then reading about small business finance left me with more questions than answers, and the project stalled. What got it moving was writing the guess down and turning the fog into questions I could go and answer.",
          ],
          media: exRow("Paper sketches of the first scan flow.", ex("sketch-00"), ex("sketch-02"), ex("sketch-04"), ex("sketch-06")),
        },
        {
          label: "Ambiguities",
          title: "So I listed everything I didn't know",
          body: "How do small businesses keep their books? What does a GST file need? I answered each question through reading, five apps and the interviews, and each answer ended up on screen.",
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
          title: "Five apps, and nobody exported for GST",
          body: "I used [Bookipi](https://play.google.com/store/apps/details?id=expense.tracker.income.receipt.budget), [FinArt](https://play.google.com/store/apps/details?id=com.finart), [Zoho Expense](https://play.google.com/store/apps/details?id=com.zoho.expense), [Zenmoney](https://play.google.com/store/apps/details?id=ru.zenmoney.androidsub) and [Axio](https://play.google.com/store/apps/details?id=com.daamitt.walnut.app) as a business owner would, noting what each did well and what was missing.",
          details: [
            "Zoho Expense showed background scanning, Zenmoney repeat transactions, Bookipi tutorial videos after sign-up, and FinArt and Axio reading bank SMS. Only Zoho could scan receipts, and none of them exported a GST-ready file.",
          ],
          media: { caption: "", alt: "What each app offered, next to Expenzo.", src: "/assets/expenzo/competitors.webp?v=2026-12-16", size: [1910, 771] },
          moreMedia: { ...exRow("Two of the apps I studied, Zoho Expense and Bookipi.", { ...ex("zoho", "Zoho Expense"), paper: true }, { ...ex("bookipi", "Bookipi"), paper: true }), browser: false },
        },
        {
          label: "Interviews",
          title: "Five owners, five notebooks",
          body: "I started with a printing-company owner, then talked to four more, an IT services owner, a valve manufacturer that exports 99% of its output, a 40-room hostel owner and a car travel operator.",
          details: [
            "Everyone mixed paper and Excel, and the bigger businesses added Tally. Typing by hand, lost receipts and the monthly GST rush came up again and again.",
            "And not everyone wanted automation. The manufacturer prefers typing because “it gives us more control over the data.” That pushed me to make every scan easy to check and correct.",
          ],
          bullets: [
            "**IT services.** The scanning apps he tried “weren't very accurate” and fixing them “took almost as much time” as typing.",
            "**Car travel.** Tally “seems complicated”, and he'd switch “if it's simple to use”.",
            "**Hostel.** Small daily costs slip through his notebook, so he asked for reminders and bills that repeat on their own.",
          ],
          media: { ...exShot("A real expense notebook and the Excel sheet sent to an auditor.", "ledger-excel"), wide: true, paper: true },
        },
        {
          label: "First cut",
          title: "The first full version, built around GST day",
          body: "I designed the first high-fidelity screens around an owner's GST day, with research notes pinned beside each decision.",
          details: [
            "Home borrowed the balance card Axio and Zoho Expense open with. Scanning moved from a floating button to the middle of the bottom bar. The expense form copied the owners' ledgers, and the Analytic Report charted income against expense by week.",
          ],
          media: exRow("Screens from the first cut.", ex("first-home", "Home"), ex("first-scanning", "Scanning"), ex("first-add", "Add transaction"), ex("first-analytics", "Analytics")),
        },
        {
          label: "Testing",
          title: "Then three owners tried it, and it broke in places",
          body: "I reviewed the first version against consistency, clarity and affordance, a few peers reviewed it, and three of the business owners I'd interviewed worked through a 14-step task in the prototype. All three finished it, but not without trouble.",
          details: [
            "The owner with no finance background didn't know where to start after logging in, which led to onboarding with tutorial videos. Another liked the B2B and B2C export and repeating bills, and asked for bulk import from Excel. A third wanted Tally integration and automatic GST calculation.",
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
          title: "The final version covers the moments around the main path",
          body: "A failed scan offers to add the expense by hand or retake the photo, with the receipt already attached. Income or an expense can be added from the plus button, with a receipt from the camera or files. New users sign in with Google or Apple and get short tutorial videos on home.",
          media: exRow("Manual entry and the failed-scan path.", ex("manual-record", "Blank expense form"), ex("manual-attach", "Attaching a receipt"), ex("failed-popup", "When a scan fails")),
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "Where Expenzo could go after the prototype",
      tag: "Next",
      items: [
        { title: "Pointing out what to double-check", body: "A finished scan fills in every field, but nothing shows which ones it wasn't sure about. Marking those would tell owners where to look first." },
        { title: "Reading bank SMS", body: "FinArt and Axio create transactions from bank messages. For owners whose SMS alerts are their record, that removes more typing." },
        { title: "Tally and Excel import", body: "Owners who tested it asked for bulk import, and the bigger businesses keep their books in Tally. Syncing with it meets them where they work." },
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
      title: "What paper-first businesses taught me",
      items: [
        { title: "I got stuck, and a written guess got me out", body: "The stall ended once I wrote down what I believed and turned it into questions I could answer." },
        { title: "One notebook beat every article I read", body: "A real expense book and one auditor sheet told me more about the form than any research." },
        { title: "The real competitor was a notebook", body: "When people don't use an app, what they use instead is what you're designing against." },
        { title: "I couldn't fix everything the owners raised", body: "So I fixed what blocked the main path and logged the rest as next steps." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "From typing receipts to reviewing scans",
      intro: "It started as a guess that owners struggle with receipts. Five owners, five apps and three tests turned it into a prototype that scans in the background, records expenses the way accountants read them, repeats regular bills and exports a file ready for GST. The owner stops typing and starts checking.",
      before: "Paper ledgers, Excel sheets and a rush to type every bill in before the GST deadline",
      beforeStat: { value: "By hand", label: "Every receipt, every month" },
      after: "Scan, review, repeat and export in one app",
      stat: { value: "3 of 3", label: "Owners finished the 14-step test" },
    },
  ],
};

export const caseStudies: CaseStudy[] = [superfansSocialFeed, cartAbandonment, modernCart, expenzo];

