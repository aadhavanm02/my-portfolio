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
  // The still shown before a looping recording starts.
  poster?: string;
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
  // Split the row's screenshots over several lines, with this many on each, so they show larger.
  lines?: number[];
  // One tall screenshot on the left, the rest stacked beside it.
  sideBySide?: boolean;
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
  // The change told in three beats.
  noticed: string;
  did: string;
  why: string;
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
  // A user flow: an icon and one line for what the person does, then what the agent does next.
  flow?: Array<{
    icon: "describe" | "answer" | "design" | "approve" | "accept" | "edit" | "test" | "publish";
    title: string;
    body: string;
    then: string;
  }>;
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
    | { kind: "journey"; video?: MediaItem; /* Shown in place of the video while the video is being redone. Remove it to bring the video back. */ animation?: { alt: string; src: string; poster: string }; lanes: JourneyLane[] }
    | {
        kind: "solution";
        // Names for the three beats, when they aren't What I noticed, What I did and Why I chose it.
        labels?: [string, string, string];
        items: ChangeItem[];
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
  // Asks for the access code before any of the case study is shown. The card on the home page stays visible.
  locked?: boolean;
  // Work in progress: keeps the case study off the published site (page, card, Skills links), but shows it on the local dev server.
  hidden?: boolean;
  // The case study's brand color. Every accent inside it (tags, numbers, highlights, the
  // contents rail, the contact panel) uses it. Left out, it falls back to the site's black.
  brand?: string;
  // The live product behind the case study: one line with its numbers, then buttons to its public pages.
  // It closes the overview text, in place of the metrics strip.
  product?: {
    name: string;
    about: string;
    logo: string;
    // Three short facts, each on one line. The last one is always how long the project took.
    stats: Array<{ value: string; label: string }>;
    // Empty for a concept with nothing live to visit.
    links: Array<{ label: string; href: string }>;
  };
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
  // Keeps the overview animation in place but doesn't show it. Remove it to show the animation again.
  heroHidden?: boolean;
  // The address in the browser bar on desktop screenshots, like the walkthrough video preview.
  browserUrl?: string;
  // Phone screens shown side by side in the Keep exploring card, in place of the card image.
  previewScreens?: string[];
  sections: CaseSection[];
};

// ---------- Cart Abandonment screenshots ----------
// Bumped whenever these screenshots are replaced, so browsers fetch the new files.
const CA_VERSION = "2026-12-20";

const caSizes = {
  "dashboard-overview": [1945, 1010],
  dashboard: [1945, 2000],
  "email-list": [2000, 560],
  "rule-engine": [1065, 522],
  "email-drawer": [2000, 1347],
  "settings-general": [2000, 1140],
  "integrations-webhook": [2000, 780],
  "integrations-ottokit": [2000, 720],
  "nav-per-report": [1100, 420],
  "nav-page-tabs": [1100, 420],
  "nav-pill-tabs": [1100, 420],
  "topbar-live": [1100, 420],
  "email-report": [2000, 1180],
  "email-report-top": [2000, 720],
  "email-logs": [2000, 1110],
  "logs-full-page": [2000, 1511],
  "logs-drawer": [2000, 1220],
  "dashboard-switch": [2000, 990],
  "dashboard-v2-revenue": [2000, 990],
  "popup-no-thanks": [865, 1380],
  "popup-required": [865, 1260],
  "popups-list": [2000, 470],
  "popup-preview": [825, 464],
  "pro-dashboard": [905, 465],
  "pro-emails": [2000, 590],
  "old-report": [2000, 1548],
  "old-tabs": [1100, 420],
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
  "nav-per-report": ["full/nav-per-report", [2000, 1511], [0, 0, 1100, 420]],
  "nav-page-tabs": ["full/nav-page-tabs", [2000, 1347], [0, 0, 1100, 420]],
  "nav-pill-tabs": ["full/nav-pill-tabs", [2000, 1347], [0, 0, 1100, 420]],
  "logs-drawer": ["full/logs-drawer", [2000, 1698], [0, 0, 2000, 1220]],
  "topbar-live": ["full/topbar-live", [2000, 1347], [0, 0, 1100, 420]],
  "email-report": ["full/email-report", [2000, 1347], [0, 0, 2000, 1180]],
  "email-report-top": ["full/email-report-top", [2000, 1347], [0, 0, 2000, 720]],
  "email-logs": ["full/email-logs", [2000, 1906], [0, 0, 2000, 1110]],
  "dashboard-switch": ["full/dashboard-switch", [2000, 1572], [0, 0, 2000, 990]],
  "dashboard-v2-revenue": ["full/dashboard-v2-revenue", [2000, 1347], [0, 0, 2000, 990]],
  "popup-no-thanks": ["full/popup-no-thanks", [1689, 2000], [795, 60, 865, 1380]],
  "popup-required": ["full/popup-required", [1689, 2000], [795, 160, 865, 1260]],
  "popup-in-plugin": ["full/popup-in-plugin", [1689, 2000], [795, 0, 865, 1460]],
  "popup-rules": ["full/popup-rules", [2000, 1347], [907, 0, 1093, 1347]],
  "old-tabs": ["full/old-tabs", [2000, 699], [0, 0, 1100, 420]],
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
    hook: "Every new feature wanted a spot in the top bar. There wasn't room for all of them.",
    before: [
      "The old plugin had three tabs. The new plan added Product Report, Email Logs, Integrations and Popup Templates. If every report got its own tab, the top bar would be full before the next feature arrived.",
      "A dropdown in the top bar could solve that, but we were hesitant. You don't see one in most dashboards, and most plugins in the Brainstorm Force family don't have one either.",
    ],
    turningIntro: "So we tried the familiar route first, with tabs above the table and then inside it. Both worked for two reports, but a third would have been hard to fit. That's when I added one more version, with the dropdown.",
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
        body: "Keeps the top bar short and groups the reports in one place. The trade-off is one extra click, and a pattern our other plugins rarely use.",
        chosen: true,
      },
    ],
    reasoning: [
      "We took it to the CEO, who was comfortable with a dropdown in the top bar, so we went ahead. Owners who check reports regularly need one extra click. In return, the top bar stays short for everyone, and a new report can join the list without adding another tab.",
    ],
    next: [
      "I designed the Reports dropdown with Email Report and Product Report, with the same table layout in both so they feel like one place.",
    ],
    result: [
      "It shipped. The top bar has Dashboard, Follow Up Emails, Reports, Integrations and Settings. Popups came in the second release, so you won't see that tab in this screenshot.",
    ],
    media: [
      {
        ...caRow(
          "Three dropped versions of the Reports navigation, and the live top bar with the Reports dropdown open.",
          { ...ca("nav-per-report", "A tab for each report"), status: "dropped" },
          { ...ca("nav-page-tabs", "Underline tabs above the table"), status: "dropped" },
          { ...ca("nav-pill-tabs", "Pill tabs inside the table card"), status: "dropped" },
          { ...ca("topbar-live", "A dropdown under Reports"), status: "shipped" },
        ),
        lines: [2, 2],
      },
    ],
  },
  {
    title: "Why Email Logs became a full page, not a side drawer",
    hook: "I wanted a drawer, for consistency. The PM and developers wanted a full page. One cart's worth of data settled it.",
    before: [
      "Editing a follow-up email already opened in a drawer beside the list. Email Logs, the full story of one abandoned cart, needed a home too. During the research I saw that ELEX, one of the competitors, opens each cart in a side panel over the list. I took that as my reference, and it matched our email editor too.",
    ],
    turningIntro: "The PM and developers pushed back, because Email Logs is a detailed report and not a quick edit. So I laid out everything one cart holds, and it didn't fit in a drawer.",
    options: [
      {
        title: "A side drawer",
        body: "Consistent with the email editor, and the list stays in view.",
        dropped: "Email Logs holds a lot, from scheduled emails to billing and shipping addresses and the full order. A drawer has a narrow, fixed width, so the order table gets cramped and the rest stacks into one long scroll.",
        badge: "My first proposal",
      },
      {
        title: "A full page",
        body: "Room for every detail, with a full-width order table. The trade-off is leaving the list, and a different pattern from the email editor.",
        chosen: true,
      },
    ],
    reasoning: [
      "Seeing it all laid out, I agreed with them. With a full page, an owner checking several carts in a row has to go back to the list each time. But the drawer was too narrow to show even one cart clearly. Quick edits, like the follow-up emails, kept the drawer. The old plugin also used a full page here, so existing users would recognise it.",
    ],
    next: [
      "I designed Email Logs as a full page, with email details first, then billing and shipping side by side, then the order items with totals.",
    ],
    result: [
      "The full page shipped. Now I ask early whether a screen is a quick edit or a detailed read, because that decides the pattern more than consistency does.",
    ],
    media: [
      caRow(
        "The side panel in the ELEX plugin, Email Logs in a side drawer beside the list, then Email Logs on a full page.",
        { src: `/assets/cart-abandonment/competitors/elex-panel.webp?v=${CA_VERSION}`, size: [1140, 695], label: "My reference, ELEX" },
        { ...ca("logs-drawer", "A side drawer, my first proposal"), status: "dropped" },
        { ...ca("logs-full-page", "A full page"), status: "shipped" },
      ),
    ],
  },
  {
    title: "Why the dashboard chart always compares two numbers",
    hook: "A chart that changes when you click a card sounds clever. Would anyone know to click?",
    before: [
      "The old page had six number cards and no chart at all. Owners could see the totals for any date range, but had to compare ranges themselves to know whether recovery was getting better.",
    ],
    turningIntro: "To answer that, the chart had to show two things together, the revenue that can still be recovered and the revenue that already has.",
    options: [
      {
        title: "One chart that switches with the cards",
        body: "Click any metric card and the chart shows that metric, so one chart covers everything.",
        dropped: "The interaction is hidden. Owners might never find it, or wonder why the chart changed.",
      },
      {
        title: "A smaller chart with Order and Revenue tabs",
        body: "Takes up less space, and leaves room beside it for other links.",
        dropped: "The chart is too small to show all the important numbers, and orders and revenue sit on separate tabs.",
      },
      {
        title: "A fixed chart comparing two metrics",
        body: "Recoverable revenue and recovered revenue, always on the same chart. Less flexible, but there is nothing to click or discover.",
        chosen: true,
      },
    ],
    reasoning: [
      "With both on one chart, an owner can see how much is still there to win back and how much has already come in, without clicking anything. The chart doesn't show the trend of the other metrics. Owners still get those totals on the cards, and changing the dates lets them compare periods.",
    ],
    next: [
      "I designed the chart with both lines, a legend, and a date picker that updates the cards and the chart together. After trying the tabbed version, I went back to the first dashboard and refined it over a few rounds.",
    ],
    result: [
      "It shipped. The live dashboard shows the six cards above the comparison chart.",
    ],
    media: [
      {
        ...caRow(
          "Two dropped dashboard charts, and the live dashboard with both revenue lines.",
          { ...ca("dashboard-switch", "The chart follows the selected card"), status: "dropped" },
          { ...ca("dashboard-v2-revenue", "Order and Revenue tabs"), status: "dropped" },
          { ...ca("dashboard-overview", "Both revenue lines"), status: "shipped" },
        ),
      },
    ],
  },
  {
    title: "Why shoppers can skip the email popup",
    hook: "No email, no recovery. But ask for it at every Add to Cart, and it feels like a login wall.",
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
      "So a skipped popup costs a store less than it seems. Still, there was a real trade-off. Forcing the email can push shoppers away, and letting them skip means fewer emails. Some owners want every email they can get, and others would rather not push. One fixed rule would fail one of them, so I made it the owner's choice, with an “Email Address Is Mandatory?” toggle. The toggle is off by default, so shoppers only have to give an email if the owner decides they should.",
    ],
    next: [
      "When the toggle is off, the popup shows a “No thanks” link with editable text. The template list counts “No thanks” clicks, so store owners can see how many shoppers skip and decide for themselves.",
    ],
    result: [
      "It shipped with Popup Templates in Pro. Owners can turn the requirement on or off, and the “No thanks” count helps them judge.",
    ],
    media: [
      caRow(
        "Popup settings with the email required, and with the email optional and a No Thanks text field.",
        ca("popup-required", "Email required"),
        ca("popup-no-thanks", "Email optional, with “No thanks”"),
      ),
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
  "popup-items-tablet-box": [2216, 3268],
  "popup-items-mobile-box": [1188, 2544],
  "slideout-full": [2000, 1250],
  "popup-full": [2000, 1250],
  "live-preview": [2000, 1157],
  "custom-icon-card": [1701, 1961],
  "icon-preview-card": [1720, 2176],
} satisfies Record<string, [number, number]>;

type McShot = keyof typeof mcSizes;

// Bumped whenever the ModernCart screenshots are replaced, so browsers fetch the new files instead of cached ones.
const MC_VERSION = "2026-12-26";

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
  "popup-items-tablet-box": ["full/popup-tablet", [1536, 2048], [173, 147, 1190, 1754]],
  "popup-items-mobile-box": ["full/popup-mobile", [780, 1690], [43, 104, 693, 1484]],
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
    title: "Why I wanted Pro features locked with a badge, not hidden",
    hook: "Some features that free users relied on were moving to Pro. I wanted to show them locked, with a PRO badge. The team chose to hide them.",
    before: [
      "The PM shared which features stayed Free and which moved to Pro. Some free users were already using features that were about to move. Nothing was decided yet about what those users would see the next time they opened settings.",
    ],
    turningIntro: "Either way, free users could no longer use these features. The question was whether the page should say where they went.",
    options: [
      {
        title: "Hide Pro features completely",
        body: "Free users see only the settings they can use, so the page stays clean. But an owner who used a feature last week opens settings and finds it gone, with nothing on the page to explain why.",
        chosen: true,
        badge: "Team's choice",
      },
      {
        title: "Keep them on the page, but locked",
        body: "The setting is greyed out, so it can't be changed. A PRO badge sits beside its name, with an “Upgrade now” note under it. Free users can't use the feature, but they can see it now belongs to Pro. The trade-off is a busier page.",
        dropped: "With this many Pro settings, a badge on each one would make the page look cluttered and harder to use.",
        badge: "My proposal",
      },
    ],
    reasoning: [
      "The team had a fair point about clutter. Hiding a setting here also leaves no gap, because the rows below it simply move up.",
      "My concern was the timing. I wanted the locked settings to stay at the start, so owners could see what had moved to Pro, and be hidden later once people were used to the change. Hiding them straight away was too sudden. I put that case to the PM and leadership, with designs for both.",
    ],
    next: [
      "I designed the locked settings with PRO badges and “Upgrade now” notes, an upgrade modal, and a Free vs Pro tab comparing every feature side by side.",
    ],
    result: [
      "The team hid the Pro settings, and the live plugin still works that way. New owners get a simpler page, but owners who lost a feature are worse off. So they were told through an in-app notification, the changelog, a top bar message and email.",
      "The same question had a different answer in [Cart Abandonment Recovery](/work/cart-abandonment-recovery). On that dashboard, the Pro-only Product Report sits beside the email report. Removing it would leave a gap or stretch the email report across the full width. So the card stays in place, with a PRO badge and an upgrade button instead of the data.",
      "I still think hiding them on day one was too early. But the team decided with both options in front of them, and where to draw the line between Free and Pro is a business call.",
    ],
    media: [
      {
        ...mcRow(
          "My proposal with locked settings, the upgrade modal opened from a locked setting, and the Free vs Pro tab.",
          { ...mc("general-pro", "Locked settings"), status: "dropped" },
          mc("upgrade-modal", "Upgrade modal"),
          mc("free-vs-pro", "Free vs Pro tab"),
        ),
        lines: [3],
      },
    ],
  },
  {
    title: "Why I added product suggestions to the cart",
    hook: "An empty cart should say it's empty. It can also offer a suggestion.",
    before: [
      "Shoppers don't always open the cart with a plan. Some tap the floating cart icon by mistake, and some just want to see what it does. The cart told them it was empty, which is right, but the rest of the panel went unused.",
      "Once they added items, the cart listed what they had picked and nothing else.",
    ],
    turningIntro: "The idea came from the competitor review. [FunnelKit Cart](https://funnelkit.com/woocommerce-cart/) already used this space to suggest products.",
    options: [
      {
        title: "Keep the cart as it is",
        body: "It's simple and accurate, with nothing to distract from checkout.",
        dropped: "It works, but a shopper who is only looking around sees nothing to look at.",
      },
      {
        title: "Suggest a product or two inside the cart",
        body: "The cart still says it's empty, then offers something the shopper may like. They can add it, or ignore it and close the cart. The risk is clutter that pulls attention away from checkout.",
        chosen: true,
      },
    ],
    reasoning: [
      "It had to stay a suggestion, because someone who opened the cart out of curiosity hasn't asked to buy anything. A shopper who is ready to pay also gets one more thing to look past. So the suggestions sit below the items and show only one or two products.",
    ],
    next: [],
    nextList: [
      "**Empty cart:** the message that the cart is empty, then one featured product they can add in one tap, and a Shop Now button.",
      "**Cart with items:** a small “You might also like” carousel below the items. Owners choose whether it shows one product or two.",
    ],
    result: [
      "The team agreed straight away, and both shipped. The popup cart uses the same suggestions, and owners can rewrite the suggestion titles in the Text Label tab.",
    ],
    media: [
      mcRow(
        "The empty cart without and with a suggestion, and the cart with items and the carousel.",
        mc("popup-empty", "Empty, no suggestion"),
        mc("cart-empty-panel", "Empty, with a suggestion"),
        mc("cart-two-panel", "With items and the carousel"),
      ),
    ],
  },
  {
    title: "Why I proposed a popup cart as a second cart type",
    hook: "Not every store wants a sliding cart. But it was the only type ModernCart offered.",
    before: [
      "Owners could change the cart's colours and words, but not how it opened. If a sliding cart didn't suit their store, they had no other layout to try.",
    ],
    turningIntro: "Owners already had other layouts to pick from elsewhere. [WooCommerce Fast Cart](https://barn2.com/woocommerce-cart/) opened its cart in a lightbox, in the centre of the page.",
    options: [
      {
        title: "Offer only the sliding cart",
        body: "The shopper still sees the page behind it, so it feels light. There is one layout to design and maintain.",
        dropped: "Owners who want a different layout would have to find another plugin.",
      },
      {
        title: "Add a popup cart as a second type",
        body: "It opens in the centre of the page and gets the shopper's full attention. The trade-off is that it covers the page while it's open.",
        chosen: true,
        badge: "Added alongside",
      },
    ],
    reasoning: [
      "The aim was to give owners a choice, not to replace the sliding cart. Neither type is right for every store, so I proposed offering both, with the sliding cart as the default. Both open from the floating cart icon, like the chat buttons people already know. With the popup, shoppers lose sight of the page while it's open, so a store has to choose it.",
    ],
    next: [
      "I designed every state of the popup. It can be empty, empty with suggestions, or full in two item styles, and each state has a desktop, tablet and mobile design. On small screens the carousel drops from two products to one so the cards stay readable.",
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
    title: "Why every style setting can go back to its default",
    hook: "An owner changes a colour, the cart's width and the animation speed, then can't remember what they were before. So next time, they leave everything alone.",
    before: [
      "Owners hold back on restyling when they're not sure they can undo it. A wrong colour, a width typed without knowing whether it was in pixels or percent, or an animation set too slow could make the cart look or feel wrong.",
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
        body: "A reset beside each colour, the default written under each number and the unit inside the field. A little more on screen, but every change can be undone.",
        chosen: true,
      },
    ],
    reasoning: [
      "It's a small detail, but a way back makes bold changes feel safe. The cost is a busier row for owners who never need to undo anything. To keep it easy to scan, I grouped the tab into Colors, Icon Style, Width and Miscellaneous.",
    ],
    next: [
      "Every colour got a reset icon. Every number field shows its default below it, like “Default width: 450px”, with its unit inside the field. Fitting the unit in meant bending a ForceUI rule (see Design System).",
    ],
    result: [
      "It shipped with the Styling tab. Owners can try any colour, size or speed and still get back to the default.",
    ],
    media: [
      mcRow(
        "Reset buttons on colours, and defaults and units on number fields.",
        mc("styling-colors", "Reset on every colour"),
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
    "A cart recovery plugin improved through competitor research, with a dashboard, searchable reports and more ways to reach shoppers.",
  proof: "Researched and designed end to end, 300K+ active installs",
  tone: "peach",
  image: "/assets/cart-abandonment.webp?v=2026-12-20",
  imageClass: "project-image--cart",
  browserUrl: "leafandloom.com/wp-admin · Cart Abandonment Recovery",
  headline: "How a three-tab plugin grew into a complete cart recovery product",
  summary:
    "When a shopper leaves at checkout, Cart Abandonment Recovery sends a few scheduled emails and brings some of them back. The plugin was usable, but it looked like any WordPress settings page, did less than its rivals, and didn't earn revenue for the company.",
  lead: [
    "In May 2025 we set out to change that, with a better product and Pro features worth paying for. The team studied competing plugins and agreed on one list of improvements. I was the only designer.",
    "The plugin gained a dashboard, searchable reports, new channels like SMS and WhatsApp, and a popup that asks for an email without making Add to Cart feel like a login.",
  ],
  stats: [],
  product: {
    name: "Cart Abandonment Recovery",
    about: "Brings shoppers back to the carts they left",
    logo: "/assets/products/cart-abandonment-mark.webp",
    stats: [
      { value: "300K+", label: "Active installs" },
      { value: "4.8 / 5", label: "WordPress.org rating" },
      { value: "2 months", label: "May to June 2025" },
    ],
    links: [
      { label: "See it on WordPress", href: "https://wordpress.org/plugins/woo-cart-abandonment-recovery/" },
      { label: "Visit CartFlows", href: "https://cartflows.com" },
    ],
  },
  meta: [],
  hero: {
    caption: "The plugin's new admin, clicking through the dashboard, an email being edited, the follow up report, integrations and settings.",
    src: "/assets/videos/cart-abandonment-tour.mp4?v=2026-12-20b",
    poster: "/assets/videos/cart-abandonment-tour.jpg?v=2026-12-20b",
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "A useful plugin that looked like any settings page",
      story: [
        {
          text: [
            "A store owner could open the old plugin, see how many orders and how much revenue came back, and check every abandoned cart. All of that worked. But the page used WordPress's default tabs, tables and buttons, so it felt like one more settings screen and not a product with its own name and look.",
            "It was also missing features. There was no chart to show a trend, no search or export in the report, and no channel besides email. Competing recovery plugins already had more, like charts, product reports and open and click rates for each email.",
          ],
        },
        {
          label: "What was at stake",
          text: "The plugin would keep recovering sales for stores either way. But it also had to start earning revenue for the company, and that depended on owners paying for Pro. If it looked dated and did less than its rivals, new owners could pass it over, and existing owners had little reason to upgrade.",
        },
      ],
      media: caShot("The old Report page, with six number cards and a plain table.", "old-report"),
      mapping: [
        ["The totals and the full cart table shared one long page", "Let owners understand their results at a glance, and open a report only for details", "Existing users knew the old plugin"],
        ["Reports had no search or export, and the email list didn't show how each email performed", "Save owners time, with reports they can search and export and results beside each email", "No access to store owners for testing"],
        ["One long settings page, and no room for new features", "Turn the plugin into a source of revenue, with Pro features worth upgrading for", "Feature list agreed up front"],
        ["The default WordPress look gave the plugin no identity", "Make it stand out from its rivals, with a look that belongs to the CartFlows family", "Stay within ForceUI"],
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
        src: "/assets/videos/cart-abandonment-walkthrough.mp4?v=2026-12-21v",
        poster: "/assets/videos/cart-abandonment-walkthrough.webp?v=2026-12-17c",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "Five changes, from clearer emails to new channels",
      items: [
        {
          area: "Emails",
          title: "An email list that shows how each email performs",
          noticed: "The old list showed each email's subject and timing, but not how it performed. Editing one meant a long form on its own page.",
          did: "I put the sent count and the open, click, conversion and unsubscribe rates beside each email. Editing now opens in a drawer beside the list, with the subject, body, timing, coupon, a test email and a simple rule builder.",
          why: "An owner should see which email works best without opening a report.",
          media: { ...caRow("The old Follow-Up Emails list vs the new list with sent, open, click, conversion and unsubscribe rates.", ca("old-email-list", "Before"), ca("email-list", "After")), caption: "" },
        },
        {
          area: "Reports",
          title: "Reports to search, filter and export abandoned carts",
          noticed: "The old report listed every cart and could be filtered by date and status. But it had no search and no way to export.",
          did: "I added search, a status filter, a date picker, export, a country column, coloured status chips and row actions to the Email Report. A new Product Report shows which items shoppers leave behind most and which ones they come back for.",
          why: "Owners come looking for one cart or one period, so search and filters come first.",
          media: caShot("The Follow Up Reports table with search, the status filter open, a date picker and Export.", "email-report"),
        },
        {
          area: "Integrations",
          title: "SMS, WhatsApp and webhooks to reach beyond email",
          noticed: "Email was the only way to reach a shopper, and not everyone reads their inbox.",
          did: "I designed integrations for Webhook, SMS, WhatsApp and OttoKit. Each one has its own page with an on and off toggle.",
          why: "With a page for each channel, an owner can turn one on without touching the rest.",
          media: { ...caRow("The Webhook page with its sub-menu, and the OttoKit page.", ca("integrations-webhook", "Webhook"), ca("integrations-ottokit", "OttoKit")), caption: "" },
        },
        {
          area: "Settings",
          title: "Settings in six groups, each explained in one line",
          noticed: "Settings sat on one long page, full of checkbox columns for user roles and order statuses.",
          did: "I grouped the settings into six sections in a left menu. Tracking became a toggle, checkbox columns became multi-select chips, and every setting got its own card with a one-line explanation. I also added admin alerts, Recovery Report emails and GDPR settings.",
          why: "A setting is easier to change when it says what it does.",
          media: caShot("General settings, with a sub-menu by topic, one card per setting and a save confirmation.", "settings-general"),
        },
        {
          area: "Pro",
          title: "Pro features shown across five areas of the plugin",
          noticed: "Free users needed to see what Pro adds without losing anything they already use.",
          did: "If hiding a Pro feature would leave a gap in the layout, like a missing dashboard card or table column, I kept it in place with a PRO badge and blurred numbers. If nothing would break, I hid it.",
          why: "The plugin had to earn revenue, and owners are more likely to upgrade when they can see what Pro adds. Nothing they already used for free is blocked.",
          media: { ...caRow("The free Dashboard's Pro card and the Follow Up Emails list with blurred Pro columns.", ca("pro-dashboard", "Dashboard"), ca("pro-emails", "Follow Up Emails")), caption: "" },
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "Adding more without getting in anyone's way",
      items: cartAbandonmentDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, a system I helped create",
      intro:
        "Cart Abandonment Recovery sits in the CartFlows family, next to ModernCart. Moving it to ForceUI, Brainstorm Force's shared design system, means an owner moving between these plugins finds the same layout, controls and behaviour. ForceUI was the first design system I helped build.",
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
          body: "One table style across reports, logs and templates, with coloured chips for Abandoned, Successful, Failed and Normal.",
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
      title: "From a board of competitor screens to a full admin",
      steps: [
        {
          label: "Research",
          title: "First, what were rivals doing that we weren't?",
          body: "Before any design, the team studied six competing recovery plugins, and I was part of it. We collected their screens on a references board in Figma and looked at what each one gave a store owner.",
          details: [
            "Every one of them had a dashboard or a reports page, and most had a chart. Tyche showed sent, open and click rates beside each email, with rules for who gets it. CartBounty listed the most abandoned products. VillaTheme had a drag and drop email builder. Our plugin had the totals, but no chart and no product report.",
            "**Competitors** - [CartBounty](https://wordpress.org/plugins/woo-save-abandoned-carts/), [Tyche Softwares](https://wordpress.org/plugins/woocommerce-abandoned-cart/), [YITH](https://yithemes.com/themes/plugins/yith-woocommerce-recover-abandoned-cart/), [VillaTheme](https://wordpress.org/plugins/woo-abandoned-cart-recovery/), [ELEX](https://wordpress.org/plugins/elex-abandoned-cart-recovery-with-dynamic-coupons/) and [Addify](https://woocommerce.com/products/abandoned-cart-recovery/)",
          ],
          media: {
            caption: "",
            alt: "Screens from six competing cart recovery plugins, collected on our references board in May 2025.",
            row: [
              { src: `/assets/cart-abandonment/competitors/cartbounty.webp?v=${CA_VERSION}`, size: [1140, 600], label: "CartBounty: chart and top products" },
              { src: `/assets/cart-abandonment/competitors/tyche.webp?v=${CA_VERSION}`, size: [1140, 600], label: "Tyche: results for each email" },
              { src: `/assets/cart-abandonment/competitors/yith.webp?v=${CA_VERSION}`, size: [1140, 600], label: "YITH: recovery totals" },
              { src: `/assets/cart-abandonment/competitors/villatheme.webp?v=${CA_VERSION}`, size: [1140, 600], label: "VillaTheme: email builder" },
              { src: `/assets/cart-abandonment/competitors/elex.webp?v=${CA_VERSION}`, size: [1140, 600], label: "ELEX: totals by date" },
              { src: `/assets/cart-abandonment/competitors/addify.webp?v=${CA_VERSION}`, size: [1140, 600], label: "Addify: recovery over time" },
            ],
            lines: [3, 3],
          },
        },
        {
          label: "Feature list",
          title: "Then a feature list everyone agreed on",
          body: "Every idea from the research went into a shared sheet, and the PM, developers and I decided what made the cut. We also had to think about revenue, so the list included features for Pro, not only for the free plugin. That list became my brief.",
          bullets: [
            "A dashboard with a chart and a date picker",
            "Reports with search, filters and export, plus a new Product Report",
            "Results beside every follow-up email, with a rule builder and coupons",
            "SMS, WhatsApp, webhooks and OttoKit",
            "A popup that asks for an email at Add to Cart",
          ],
          details: ["These are the main ones."],
          media: { ...caRow("Two features that made the list, new recovery channels and the email capture popup.", ca("integrations-webhook", "New channels"), ca("popups-list", "Email capture popup")), caption: "" },
        },
        {
          label: "Old to new",
          title: "Nothing existing owners relied on could go missing",
          body: "Owners already knew the old three tabs, so I gave each part of them a clear place in the new plugin. The Report tab became two things, a Dashboard for the totals and Reports for the list of carts. Follow-Up Emails and Settings kept their names.",
          details: [
            "With the old features settled, the new ones went around them. An owner who updates the plugin still finds what they used before, and can try the rest when they're ready.",
          ],
          media: { ...caRow("The old plugin with Report, Follow-Up Emails and Settings tabs, and the new top bar.", ca("old-tabs", "Before"), ca("topbar-live", "After")), caption: "" },
        },
        {
          label: "Full design",
          title: "I designed every page before the build started",
          body: "Seeing all the pages together let me solve a problem once and use the same answer everywhere. They share one navigation, one layout and one set of ForceUI parts, so a table, a status chip or a side drawer works the same way wherever an owner finds it.",
          details: [
            "It also helped the developers. They could see the whole plugin before building the first page, and reuse the same ForceUI components in code.",
          ],
          media: {
            ...caRow(
              "The Dashboard, the Follow Up Reports table and General settings, all sharing one layout.",
              ca("dashboard-overview", "Dashboard"),
              ca("email-report-top", "Reports"),
              ca("settings-general", "Settings"),
            ),
            lines: [1, 2],
          },
        },
        {
          label: "Second release",
          title: "The core plugin went out first, then the popup",
          body: "The dashboard, emails, reports, integrations and settings came in the first release. The popup followed in the second, which is why most screenshots here don't have a Popups tab.",
          details: [
            "I split its design into two parts. One is how it looks, with a live preview above the image, text and button. The other is when it shows, at Add to Cart or when a shopper is about to leave, with conditions and an optional coupon.",
          ],
          media: {
            ...caRow("The popup editor with its live preview, and the popup's rules and coupon settings.", ca("popup-in-plugin", "How it looks"), ca("popup-rules", "When it shows")),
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
          title: "I picked consistency, but the content needed more room",
          body: "I wanted Email Logs in a drawer to match the email editor. One cart's data didn't fit. Now I ask whether a screen is a quick edit or a detailed read first.",
        },
        {
          title: "Unfamiliar isn't the same as wrong",
          body: "We were unsure about the Reports dropdown because our other plugins rarely used one. Trying the familiar options first showed us why it was the better fit.",
        },
        {
          title: "The store's goal and the shopper's patience both count",
          body: "The optional email came from picturing a shopper seeing the same popup for the fifth time.",
        },
        {
          title: "Clever interactions hide things",
          body: "The chart works because both revenue lines are always there, with no click needed.",
        },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "The same job, with many more ways to do it well",
      intro: "The old plugin was usable and did its job. After the research and the improvements that followed, it does the same job with features it never had. Owners see the trend in one chart, check results beside each email, search and export their reports, and reach shoppers on SMS and WhatsApp too. And with Pro features shown where owners would use them, the plugin now has a clear way to earn revenue.",
      before: "Three usable tabs in the default WordPress look, with totals, a cart table and follow-up emails",
      beforeStat: { value: "3 tabs", label: "Report, Follow-Up Emails, Settings" },
      after: "A product with its own look, a dashboard, searchable reports, new channels and a Pro popup",
      stat: { value: "5", label: "New areas, from the dashboard to the popup" },
    },
  ],
};

const modernCart: CaseStudy = {
  slug: "modern-cart",
  brand: "#F06434",
  cardTitle: "ModernCart",
  cardSummary:
    "A side cart that keeps shoppers browsing instead of leaving the page, and suggests products they are likely to add.",
  proof: "60K+ active installs, launch-ready in one week",
  tone: "peach",
  image: "/assets/modern-cart.webp?v=2026-11-17c",
  imageClass: "project-image--modern",
  browserUrl: "dnk-store.com/wp-admin · ModernCart",
  headline: "A side cart I got ready to launch in one week, now running on 60K+ stores",
  summary:
    "In April 2025, ModernCart was a working side cart for WooCommerce. Shoppers could see and change their order from any page. But it hadn't been designed yet, and launch was a week away.",
  lead: [
    "As the only designer, with a PM and developers, I had it ready on time. Then came the bigger work. I designed a dashboard around the tasks store owners do, and a cart that suggests products instead of sitting empty.",
    "The hardest call came last. When ModernCart split into Free and Pro, some features that people already used were about to disappear from their settings.",
  ],
  stats: [],
  product: {
    name: "ModernCart",
    about: "A side cart for WooCommerce stores",
    logo: "/assets/products/modern-cart-mark.webp",
    stats: [
      { value: "60K+", label: "Active installs" },
      { value: "1 week", label: "To get launch ready" },
      { value: "3 months", label: "April to June 2025" },
    ],
    links: [
      { label: "See it on WordPress", href: "https://wordpress.org/plugins/modern-cart/" },
      { label: "Visit CartFlows", href: "https://cartflows.com" },
    ],
  },
  meta: [],
  hero: {
    caption: "The ModernCart dashboard, clicking through each settings tab and the Free vs Pro page.",
    src: "/assets/videos/modern-cart-tour.mp4?v=2026-12-26",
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
            "A store owner installs the plugin and goes looking for the floating cart icon. It's buried inside General, among settings that have nothing to do with it. A shopper opens the cart before adding anything, and it says it's empty and leaves the rest of the panel unused. Once they add a few items, it lists those items and the total, and never mentions anything that goes with them.",
            "WooCommerce's default cart sends shoppers to a separate page right when they're about to buy. Side carts fix that by opening on the page the shopper is already on, and competitors were already selling them. [Brainstorm Force](https://brainstormforce.com/) wanted ModernCart in that market, and we had one week to launch it.",
          ],
        },
        {
          label: "What was at stake",
          text: "If setting up the cart is confusing, a store owner may give up before turning it on. They already had other side carts to choose from. So ModernCart had to be quick and easy to set up, or owners would pick another plugin.",
        },
      ],
      mapping: [
        ["Scattered settings, with options like the floating cart buried in General", "Installs and good reviews, from a setup that owners can finish without help", "Work from the build developers already had"],
        ["An empty cart with one line of text, and the rest of the panel unused", "More first purchases, by suggesting a product shoppers may like", "No access to owners or shoppers"],
        ["A cart with items showed only the list and a total. A shopper looking for a related product had to close the cart and search the store", "Bigger orders, by suggesting related products below the items", "Suggestions can't get in the way of shoppers who are ready to check out"],
        ["Spacing, type and colours that didn't follow the design system", "Launch on time with a cart that looks finished", "One week to launch"],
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
          text: "**Vikram** runs DNK, a clothing store on WooCommerce, and **Arjun** is about to shop there. The video shows the cart from both sides. Vikram sets it up tab by tab. The choices that matter most come first, every line shoppers read is already written for him, the floating cart icon gets a page of its own, and every colour has a reset. Arjun opens the cart and finds suggestions instead of an empty panel. As he adds items, a bar shows how close he is to free shipping. He sees every cost before he pays, applies a coupon and checks out with one button. Vikram never writes a line of code, and Arjun finds something new to look at without leaving the cart.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "ModernCart walkthrough: Vikram sets up his store's cart, then Arjun shops with it.",
        src: "/assets/videos/modern-cart-walkthrough.mp4?v=2026-12-21v",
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
          noticed: "Owners had to look through several tabs to find basic settings.",
          did: "I split the settings into five tabs with one job each. They are My Account, General, Text Label, Floating Cart Icon and Styling.",
          why: "When a tab does only one job, its name tells an owner where to go.",
          media: { caption: "", alt: "The dashboard tabs one after another, My Account, General, Text Label, Floating Cart Icon and Styling, each scrolled through.", src: "/assets/videos/modern-cart-tabs.mp4?v=2026-11-20c", size: [1546, 964] },
        },
        {
          title: "Every word in the cart can be edited to match the store",
          noticed: "The wording was fixed, so the cart sounded the same in every store.",
          did: "I made every word shoppers see editable in the Text Label tab, from the heading to the free shipping line. Every field starts with default text already filled in.",
          why: "Because the defaults are there, an owner can change one line and leave the rest.",
          media: mcRow(
            "The Empty Cart fields in Text Label, and the empty cart they write.",
            mc("text-label-empty-fields", "Text Label"),
            mc("cart-empty-panel", "In the cart"),
          ),
        },
        {
          title: "A tab for the floating cart icon, with presets",
          noticed: "Shoppers see the floating cart icon on every page, but its settings were buried inside the General tab.",
          did: "I gave the floating cart icon its own tab. Owners can set where it sits on the page, hide it when the cart is empty, and pick from a set of preset icons.",
          why: "The floating cart icon stays on screen wherever a shopper goes in the store. If it covers something or doesn't suit the store's look, owners should be able to find its settings quickly.",
          media: mcShot("Position, hide when empty, and preset icons in their own tab.", "floating-icon-card"),
        },
        {
          title: "A tidier coupon field and an order summary that shows savings",
          noticed: "In a review, the CEO pointed out that my first coupon row, “Got a Discount Code?”, didn't look like a place to apply a code. Shoppers also couldn't see what made up their total.",
          did: "I turned the coupon row into a link that opens a field, and an applied code shows as a tag shoppers can remove. The order summary now lists shipping, tax, subtotal and savings.",
          why: "Shoppers should understand their total before checkout, not after.",
          media: mcRow(
            "A quiet link opens into a field, the code becomes a tag, and the summary shows the full total.",
            mc("coupon-link-crop", "A quiet link"),
            mc("coupon-tag-crop", "Code as a tag"),
            mc("summary-card-crop", "Full summary"),
          ),
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "How much should a cart show, and who decides?",
      items: modernCartDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Built on ForceUI, from atoms to templates",
      intro:
        "Every screen in ModernCart starts from ForceUI components. In the shopper's cart, I restyled them to suit the storefront. ForceUI is also why one week was enough to launch. I could check the developers' build against parts that already existed, instead of designing new ones. ModernCart uses all four levels of the system.",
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
        body: "In Styling, number fields needed their unit (px, % or ms) inside the field. ForceUI's input didn't support that, so I changed the component to fit a small unit badge. It shipped as plain text instead of a badge, but the unit still sits inside the field.",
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
          title: "I spent the first week checking, not redesigning",
          body: "I didn't redesign anything that week. I compared the developers' build with ForceUI, our design system, one component at a time, and noted every place they didn't match. With the PM, I logged 20 to 30 issues in a shared sheet, each with a screenshot and the change I suggested.",
          details: [
            "Developers made the changes while I prepared the assets they needed. The free version went live on schedule.",
          ],
          media: mcRow(
            "Two of the ForceUI component pages I compared the build with.",
            { src: "/assets/modern-cart/forceui/buttons.webp?v=2026-11-20", size: [440, 625], label: "ForceUI buttons", full: { src: "/assets/modern-cart/forceui/full-buttons.webp?v=2026-11-20", size: [1432, 1008], crop: [0.317, 0.0744, 0.3073, 0.62] } },
            { src: "/assets/modern-cart/forceui/input.webp?v=2026-11-20", size: [432, 414], label: "ForceUI inputs", full: { src: "/assets/modern-cart/forceui/full-input.webp?v=2026-11-20", size: [1425, 999], crop: [0.4477, 0.0511, 0.3032, 0.4144] } },
          ),
        },
        {
          label: "After launch",
          title: "Then I became a customer of five competitors",
          body: "With ModernCart live, the question changed from “is it ready?” to “what should it do next?” The company bought licences for five competing cart plugins. I installed each on a demo site and set it up as a store owner would.",
          details: [
            "That review shaped most of what came next. It led to preset and custom cart icons, cart position, style options for the cart, header and summary, and product suggestions in the cart.",
            "**Competitors** - [Side Cart WooCommerce](https://wordpress.org/plugins/side-cart-woocommerce/), [FunnelKit Cart](https://funnelkit.com/woocommerce-cart/), [Mini Cart for WooCommerce](https://wordpress.org/plugins/mini-cart-for-woocommerce/), [Side Cart & Checkout](https://woocommerce.com/products/side-cart-checkout/) and [Flycart](https://wordpress.org/plugins/woo-fly-cart/)",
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
          title: "The best ideas from the review became tickets",
          body: "I shared the list with the team, the PM set the order, and I wrote a Jira ticket for each idea. The Figma file followed the same structure, one section per ticket. These are the main ones.",
          bullets: [
            "Product suggestions inside the cart, later reused in the popup cart",
            "A popup cart, now a Cart Type setting next to the slide-out",
            "A live cart preview in the dashboard, showing the floating cart icon and the cart, empty and with items",
            "Cart header styling in the Styling tab",
            "Custom icon upload for the floating cart icon",
            "A clearer coupon field that opens from a link and shows the code as a removable tag",
          ],
          media: {
            ...mcRow(
              "Four of the ticketed ideas, product suggestions, the popup cart, the live preview and custom icon upload.",
              mc("cart-two-panel", "Product suggestions"),
              mc("popup-items", "Popup cart"),
              mc("live-preview", "Live preview"),
              mc("custom-icon-card", "Custom icon upload"),
            ),
            lines: [2, 2],
          },
        },
        {
          label: "Dashboard design",
          title: "Then I started designing the dashboard itself",
          body: "Until now I had reviewed and suggested, but not designed. With the tickets in place, I began reworking the dashboard. ForceUI already had the parts, so I skipped wireframes and worked in high fidelity from the start. The cost was less room for wild ideas early, which is why the competitor review mattered so much.",
          details: [
            "When something in the UI changed after that, I updated the design and told the developers what was different, and they updated the build to match.",
          ],
          media: {
            ...mcRow(
              "Two dashboard tabs I designed with ForceUI parts, General and Floating Cart Icon.",
              mc("general-tab", "General"),
              mc("floating-icon-card", "Floating Cart Icon"),
            ),
            lines: [1, 1],
          },
        },
        {
          label: "Assumptions",
          title: "What I assumed, because nobody tested it",
          body: "There were no interviews or usability tests, so three choices rest on assumptions. The first is that shoppers who open the cart are still shopping. The second is that owners want to change the cart's look and words without code. The third is that owners are more willing to change a setting when they can see its default.",
          media: {
            ...mcRow(
              "The three choices those assumptions shaped.",
              mc("cart-one-panel", "Suggestions in the cart"),
              mc("text-label-empty-fields", "Words without code"),
              mc("styling-width", "Defaults beside settings"),
            ),
            sideBySide: true,
          },
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What comes next, with 60K+ stores live",
      tag: "Next",
      items: [
        {
          title: "Take the live preview further",
          body: "Keep a preview of the cart beside the settings on every tab and update it with each change. Owners would see the result before they save, without opening their store in another window.",
        },
        {
          title: "Make the floating cart icon fully theirs",
          body: "Let every owner upload their own icon next to the presets, and see it on the cart button straight away, so the button matches the store's brand.",
        },
        {
          title: "Do suggestions help or distract?",
          body: "Compare orders from carts with and without suggestions, to see whether they lift order size or slow checkout.",
        },
        {
          title: "Talk to store owners",
          body: "A few conversations about how owners set up the cart would test what I could only guess from the competitor review.",
        },
        {
          title: "Revisit the Free and Pro line",
          body: "With real upgrade numbers, the case for showing locked Pro features could be tested instead of argued.",
        },
      ],
      media: [
        {
          ...mcRow(
            "The designs for the live preview beside the settings, and for uploading a custom icon.",
            mc("live-preview", "Live preview beside the settings"),
            mc("custom-icon-card", "Custom icon upload"),
          ),
          lines: [2],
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
          body: "Twenty to thirty clear issues, each with a screenshot, fixed more in a week than a new design would have.",
        },
        {
          title: "I lost the Pro argument and still did my job",
          body: "My part was putting both options in full view. Where Free ends and Pro begins is the business's call.",
        },
        {
          title: "Knowing the system's rules told me when to bend one",
          body: "The unit inside the field was worth changing a component for. Most other things weren't.",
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
      intro: "ModernCart started as a working build that nobody had designed. A week later it was live. In the months after, it gained a dashboard built around tasks, a cart that suggests products, and a second cart type. Today it runs on 60K+ stores.",
      before: "A working build with no design behind it, scattered settings and a cart that only listed items",
      beforeStat: { value: "0", label: "Stores, still unreleased" },
      after: "A task-based dashboard, a cart that suggests, and a second cart type",
      stat: { value: "60K+", label: "Active installs today" },
    },
  ],
};

// Built from the "Social Feed Case Study" doc. The brand and people in the walkthrough are made up.
const SF_VERSION = "2026-12-26sb";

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
      "Consistency is a good default, but here the content mattered more, so I went with the visual layout. The cost is a new screen for brands to learn. A brand with many posts would also see only one at a time, so there's a grid of thumbnails to scan.",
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
    hook: "I had a cleaner idea for the post view, but the release was only days away.",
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
      "I liked my proposal, but it could wait for a later release. So I fixed the view we had, and brands got the smaller improvement. Edit still sits in a menu, one click deeper than a tab, but that menu now belongs to the post and the comments stay in view.",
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
      "Report reasons as plain labels instead of coloured tags, because the tags pulled attention and needed a legend",
      "A button in the review popup that opens the post in the feed, so merchants can see the comments around it",
    ],
    result: [
      "The PM signed off the next day, and the dropdown shipped. Losing that argument made the design better, and I'd make the same trade again.",
    ],
    media: [
      sfRowBare("The first version with three tabs and coloured tags, my tick and cross proposal, and the status dropdown that shipped.", sf("m-v1", "First version", "dropped"), sf("m-v2", "Tick and cross", "dropped"), sf("m-reported", "Status dropdown", "shipped")),
    ],
  },
  {
    title: "Why access controls became one dropdown per question",
    hook: "Three questions and three answers each. It took four versions in three weeks to make that look simple.",
    before: [
      "Brands needed to decide who can see the feed, who can post, and who can comment. Each question had the same three answers, which were everyone, everyone except some customers, or only some customers. Brands picked those customers with customer tags.",
      "My first version gave every answer its own card. That made nine cards on one page, with tag pickers, notes and warnings opening inside them. Clear, but long, and the same words three times over.",
    ],
    turningIntro: "After three versions, I could see the pattern. The dropdown kept the page short and the radio buttons kept the notes quiet, but no version did both.",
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
  image: "/assets/superfans/overview.webp?v=2026-12-26n",
  imageClass: "project-image--superfans",
  browserUrl: "superfans.io/dashboard · Social Feed",
  headline: "A shopping video feed for brand apps, and the demo that signed 20+ brands",
  summary:
    "Brands pay Superfans every month for a shopping app of their own. But in January 2026, their shoppers were watching the brands' videos on Instagram, and opening the app only to check out.",
  lead: [
    "Social Feed brought those videos home. It's a short video feed inside each brand's app, where shoppers watch, buy and post their own videos, and the brand decides what stays up. I was the only designer, from the PM's spec to QA on the built app.",
    "Three months later, both releases were designed, and the design had become the sales pitch. We showed it to more than 30 brands, each in its own branding, and more than 20 signed up.",
  ],
  stats: [],
  product: {
    name: "Superfans",
    about: "Turns Shopify stores into shopping apps",
    logo: "/assets/companies/superfans.png",
    stats: [
      { value: "5,000+", label: "Shopify brands" },
      { value: "20+", label: "Signed up after demo" },
      { value: "3 months", label: "For both releases" },
    ],
    links: [
      { label: "See it on Shopify", href: "https://apps.shopify.com/vajro" },
      { label: "Visit Superfans", href: "https://superfans.io" },
    ],
  },
  meta: [],
  hero: {
    caption: "The merchant's Social Feed dashboard, opening a post, importing from Instagram, reviewing a reported post and the feed settings.",
    src: "/assets/videos/superfans-tour.mp4?v=2026-12-26n",
    poster: "/assets/videos/superfans-tour.jpg?v=2026-12-26n",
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
            "The brand had already made the video. Its app just had nowhere to show it, and brands had no time to make content twice.",
          ],
        },
        {
          label: "What was at stake",
          text: "If shoppers only watch on Instagram, brands lose sales they could have made in their own app. And if shoppers open the app only to check out, brands have little reason to keep paying Superfans for it.",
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
        src: "/assets/videos/superfans-walkthrough.mp4?v=2026-12-26n",
        poster: "/assets/videos/superfans-walkthrough.webp?v=2026-12-26n",
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "A feed where shoppers can watch, shop and post",
      items: [
        {
          area: "App",
          title: "A vertical feed where shoppers watch, buy and answer",
          noticed: "Shoppers already knew how to scroll a vertical video feed. What they couldn't do was watch and buy in the same app.",
          did: "I added a Feed tab to the bottom bar that opens a full-screen feed. A product tag on each post opens the product page in one tap. Polls and This or That questions appear between the videos, so brands hear from shoppers without sending a survey.",
          why: "Shoppers already know how to scroll, so the product tag is the only new thing to learn.",
          prototype: "sf-feed",
          media: sfRow("The feed with the Feed tab, and a product tag on a post.", sf("p-feed"), sf("u-posted")),
        },
        {
          area: "App",
          title: "Comments, with replies and reporting",
          noticed: "Comments help build a community, but they are also the first place things go wrong.",
          did: "I designed replies, editing, deleting with a confirmation, and an empty state. Shoppers and the brand can report a comment with a reason. A severe report, or enough reports, hides it at once, and the brand decides on the rest. When a notification opens a comment, that comment is highlighted and a back button takes the shopper back.",
          why: "A brand will only allow comments if it can step in when one goes wrong.",
          media: sfRowBare("The comments sheet, reporting with a reason, the confirmation and deleting a comment.", sf("p-comments"), sf("p-report"), sf("p-report2"), sf("p-delete")),
        },
        {
          area: "Posting",
          title: "Shoppers post from the feed or a product page",
          noticed: "The best moment to post about a product is while you're looking at it.",
          did: "I designed a short posting flow. Shoppers pick a photo or video, write a caption, tag up to five products and share. The post waits for the brand's approval, and the shopper can see whether it's under review, published, rejected or failed. A feed icon on the product page starts a post with that product already tagged.",
          why: "If a post waits for approval and shows no status, it feels like it got lost.",
          media: sfRowBare("Picking media, writing a caption, tagging products, and the post under review.", sf("u-picker"), sf("u-caption"), sf("u-multi"), sf("u-review")),
        },
        {
          area: "Dashboard",
          title: "Brand posts, from scratch or from Instagram",
          noticed: "Brands already had videos on Instagram. They shouldn't have to make them twice.",
          did: "I let brands link Instagram and import several posts at once, either their own or ones they're tagged in. They can also make a new post, with a phone preview that fills in as they go.",
          why: "Importing what a brand already has is quicker than filling an empty feed by hand.",
          media: sfRowBare("Connecting the brand's Instagram account, then picking posts to import.", sf("d-link"), sf("d-import")),
        },
        {
          area: "Moderation",
          title: "One list for everything shoppers report",
          noticed: "Once shoppers could post, brands needed to handle reports without watching the feed all day.",
          did: "I put every reported post and comment in one list, with the number of reports, the reason and the date. A status dropdown keeps an item up or hides it, and reviewed items move to their own tab. Brands can select several items at once, and a review popup shows the post with the comments around it.",
          why: "Every report needs a decision, so the reason and the action sit in the same row.",
          media: sfRowBare("The Reported tab with its status dropdown, and reviewing a reported post.", sf("m-reported"), sf("m-review")),
        },
        {
          area: "Access",
          title: "Who can view, post and comment",
          noticed: "Some brands want the feed open to everyone. Others want it open only to certain customers.",
          did: "I let brands choose who can view, who can post and who can comment. Each one can be open to everyone, to everyone except some customers, or only to some customers, picked with customer tags. Shoppers who are left out see a clear message instead of a missing button.",
          why: "With three separate questions, a brand can let everyone watch and only some people post.",
          media: { ...sfRowBare("Access control options, and the restricted views in the app.", sf("ac-only"), sf("a-comment"), sf("a-feed")), phone: false },
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "My first idea was rarely the one we shipped",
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
          title: "Every rival let brands post. None of them let shoppers",
          body: "Shoppable video was everywhere, but always one-way. Tapcart, the closest app platform, adds a “For You” video feed through Tolstoy. Videowise and Firework put shoppable videos on the web store and import Instagram and TikTok clips. Yotpo shows customer photos the brand picks, mostly sent in with reviews.",
          details: ["None of them let shoppers post or comment inside the brand's own app. Instagram and TikTok do, but there the platform owns the community, not the brand. That gap became the direction, a feed where shoppers take part and the brand stays in control."],
          media: { ...sfShot("What each competitor offered, next to what Social Feed set out to build.", "competitors"), caption: "" },
        },
        {
          label: "Shopper feed",
          title: "The shopper feed came first",
          body: "The app is what shoppers see and what brands buy, so I started there. First the full-screen feed, then everything that sits on top of a video, the product tag, likes, comments, the caption and the Feed tab.",
          details: ["The feed went through three versions before it was ready for development. Along the way, the Like buttons in the comments sheet got bigger. The shopper's own avatar now sits beside the input, edited comments carry an (Edited) label, and the separate send button is gone."],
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
          body: "Every round was reviewed with the design team, the PM and the CEO, and logged as a version on the canvas. Once each area was built, I compared it with the designs and logged every issue with a screenshot and the matching design. Most were small things, like spacing, alignment and states that didn't match, but fixing them is what makes a product feel finished.",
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
          body: "A swipe-up hint, an “Introducing Social Feed” sheet and a feed section on the product page are designed but not live yet. They are small hints in places shoppers already visit, instead of a tutorial.",
        },
        {
          title: "Post metrics for brands",
          body: "Show click-through rate, unique views, likes and comments in the post header, so brands can see which videos lead to sales.",
        },
        {
          title: "More ways to take part",
          body: "Add order ratings and open questions as new blocks in the feed, so brands hear more from shoppers.",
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
        { title: "I reached for the familiar layout first", body: "After two dashboards, I saw that videos need to be seen, not listed. Now I ask what the content is before I pick a pattern." },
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
      title: "A feed that 20+ brands signed up for after the demo",
      intro: "Brand apps used to be only a checkout. Now they have a feed where shoppers can watch, buy, talk and post, with the brand in control of all of it. And the design did one more job nobody planned for. It sold the feature.",
      before: "Brand apps built only for buying, with no place for video, shopper posts or a community",
      beforeStat: { value: "0", label: "Videos inside the app" },
      after: "Videos to shop, comments, shopper posts and the controls to keep it safe, and 20+ brands signed",
      stat: { value: "20+", label: "Brands signed up after the demo" },
    },
  ],
};


// ---------- Expenzo screenshots ----------
// Exported from the project's Figma file at 2x. Bump when replaced.
const EX_VERSION = "2026-12-20b";

const exSizes = {
  splash: [784, 1700], reminder: [784, 1700], home: [784, 1700], camera: [784, 1700], scanning: [784, 1700],
  "scan-status": [784, 1700], "scan-done": [784, 1700], record: [784, 1700], "select-category": [784, 954],
  "add-category": [784, 1700], "record-category": [784, 1700], "home-updated": [784, 1700], analytics: [784, 1700],
  "repeat-edit": [784, 1700], "repeat-sheet": [784, 520], "repeat-set": [784, 1700], "analytics-export": [784, 1700],
  export: [784, 1700], exported: [784, 1700], "failed-notified": [784, 1700], "failed-popup": [784, 1700],
  "record-empty": [784, 1700], "tax-sheet": [784, 500], "fab-menu": [720, 340], "manual-record": [784, 1700],
  "first-scanning": [784, 1700], "first-two-status": [784, 1700], "first-being-scanned": [784, 1700], "first-add": [784, 1700],
  "first-analytics": [784, 1700], "first-home": [784, 1700], "var-home-same": [784, 1700], "var-home-green": [784, 1700],
  "future-match": [784, 1700], "future-offline": [784, 1700],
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
      "Four more owners kept their books the same way, so I trusted their columns over a generic form. That makes the form longer, which is a burden for a small cash expense with no invoice. Those fields can stay empty, and a scan fills in the ones it can read.",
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
  image: "/assets/expenzo/card.webp?v=2026-12-20",
  previewScreens: ["home", "scan-done", "record", "analytics"].map((name) => `/assets/expenzo/${name}.webp?v=2026-12-20`),
  imageClass: "project-image--expenzo",
  headline: "An expense tracker for owners who spend the end of every month typing bills into Excel",
  summary:
    "Every month, small business owners in India do the same thing before the GST deadline. They sit with a pile of receipts, a notebook and a spreadsheet, and type it all in. Expenzo is a concept app that reads the receipt for them, fills in the GST details, and exports a file ready for the accountant.",
  lead: [
    "I designed it on my own over three months in 2024, from picking the problem out of 18 options to a tested prototype. I interviewed five owners, studied five competing apps and tested the first version with three of those owners.",
    "The hard part was trust. One owner had tried scanning apps and found that fixing their mistakes took as long as typing. So the main question wasn't how to scan. It was how much of the scanning to show.",
  ],
  stats: [],
  product: {
    name: "Expenzo",
    about: "A concept app for small business owners",
    logo: "/assets/products/expenzo.webp",
    stats: [
      { value: "Concept", label: "Not shipped" },
      { value: "5 owners", label: "Interviewed" },
      { value: "3 months", label: "Sep to Nov 2024" },
    ],
    links: [],
  },
  meta: [],
  hero: {
    caption: "Four Expenzo screens, left to right. A receipt is photographed, scanned, saved as an expense and exported.",
    src: "/assets/videos/expenzo-tour.mp4?v=2026-12-20b",
    poster: "/assets/videos/expenzo-tour.jpg?v=2026-12-20b",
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
            "The tools exist, but they didn't fit. The travel operator found Tally too complicated to start with, and most expense apps I studied couldn't read a receipt or produce what an accountant files for GST.",
          ],
        },
        {
          label: "What was at stake",
          text: "Missed entries and wrong categories lead to wrong reports, and wrong GST records can mean penalties. Every hour spent typing is also an hour not spent running the business.",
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
        src: "/assets/videos/expenzo-walkthrough.mp4?v=2026-12-20",
        poster: "/assets/videos/expenzo-walkthrough.webp?v=2026-12-20",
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
          noticed: "Owners wanted to see money in and money out in one place.",
          did: "I put the total balance, this month's income and expenses, and the latest transactions on the home screen. The scan button sits in the middle of the bottom bar, and a plus button adds income or an expense by hand.",
          why: "Scanning is the job owners repeat most, so the button sits within easy reach of the thumb.",
          media: exShot("Home, with this month's numbers and scanning in the middle of the bottom bar.", "home"),
        },
        {
          title: "Categories each business can create and colour",
          noticed: "Every owner I met sorted costs like rent, materials and fuel in their own way. A fixed list never quite fits.",
          did: "I put common categories in a sheet, with a “+” to add a new one for expenses or income and give it its own colour. A printing business can add “Printing Supply” instead of filing everything under “Material”.",
          why: "Reports only help when the categories match how the owner thinks.",
          media: exRow("Choosing a category, creating one, and the expense saved with it.", ex("record-category-sheet", "Select category"), ex("add-category", "Add category"), ex("record-category", "Saved")),
        },
        {
          title: "Repeating bills, entered once and added automatically",
          noticed: "Utilities, wages, rent and internet are due every month, and owners type them in every time. The hostel owner asked for bills that repeat on their own.",
          did: "I let any transaction repeat every week, month or year, an idea I borrowed from Zenmoney.",
          why: "Nobody should have to type a predictable bill twice.",
          media: exRow("Picking a repeat interval for the internet bill.", ex("repeat-edit", "Edit expense"), ex("repeat-edit-sheet", "Repeat by week, month or year")),
        },
        {
          title: "Analytics with a weekly chart and real filters",
          noticed: "The business owners who tested the prototype wanted specific dates and categories, not just week, month or year.",
          did: "I designed a weekly income and expense chart, a summary and a Filter page. The month arrows sit on the right, close to the thumb.",
          why: "Accountants ask about a period or a category, so the filters match those questions.",
          media: exRow("The Analytic Report and its Filter page.", ex("analytics", "Analytic Report"), ex("filter", "Filter")),
        },
        {
          title: "A way forward when a receipt won't scan",
          noticed: "Scans struggle with poor photos and handwriting. One owner had already tried scanning apps that got things wrong.",
          did: "I designed a failure notification and a pop-up with two choices, Add Manually or Retake Receipt. Add Manually opens the form with the receipt photo already attached.",
          why: "Trust comes from handling mistakes well, not from promising there won't be any.",
          media: exRow("The failure notification, the choice, and the form with the receipt attached.", ex("failed-notified", "Failure notification"), ex("failed-popup", "Add manually or retake"), ex("record-empty", "Receipt attached")),
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "What real owners and receipts made me change",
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
        alt: "Expenzo's components, from the balance card, transaction rows and input cards to the buttons, category chips and notification, with the text and colour styles beside them.",
        row: [
          { src: "/assets/expenzo/ds-components.webp?v=2026-12-21", size: [2000, 1126], label: "Components" },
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
            "Then reading about small business finance left me with more questions than answers, and the project stalled. What got it moving was writing the guess down and turning what I didn't know into questions I could go and answer.",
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
          title: "Five apps, and none of them exported for GST",
          body: "I used [Bookipi](https://play.google.com/store/apps/details?id=expense.tracker.income.receipt.budget), [FinArt](https://play.google.com/store/apps/details?id=com.finart), [Zoho Expense](https://play.google.com/store/apps/details?id=com.zoho.expense), [Zenmoney](https://play.google.com/store/apps/details?id=ru.zenmoney.androidsub) and [Axio](https://play.google.com/store/apps/details?id=com.daamitt.walnut.app) as a business owner would, noting what each did well and what was missing.",
          details: [
            "Each app taught me something. Zoho Expense scans in the background, Zenmoney repeats transactions, Bookipi shows tutorial videos after sign-up, and FinArt and Axio read bank SMS. But only Zoho could scan receipts, and none of them exported a GST-ready file.",
          ],
          media: { caption: "", alt: "What each app offered, next to Expenzo.", src: "/assets/expenzo/competitors.webp?v=2026-12-16", size: [1910, 771] },
          moreMedia: { ...exRow("Two of the apps I studied, Zoho Expense and Bookipi.", { ...ex("zoho", "Zoho Expense"), paper: true }, { ...ex("bookipi", "Bookipi"), paper: true }), browser: false },
        },
        {
          label: "Interviews",
          title: "Five owners, five notebooks",
          body: "I started with a printing-company owner, then talked to four more. They were an IT services owner, a valve manufacturer that exports 99% of its output, a 40-room hostel owner and a car travel operator.",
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
            "The home screen opens with a balance card, like Axio and Zoho Expense. Scanning moved from a floating button to the middle of the bottom bar. The expense form copied the owners' ledgers, and the Analytic Report charted income against expense by week.",
          ],
          media: exRow("Screens from the first cut.", ex("first-home", "Home"), ex("first-scanning", "Scanning"), ex("first-add", "Add transaction"), ex("first-analytics", "Analytics")),
        },
        {
          label: "Testing",
          title: "Then three owners tried it and found the weak spots",
          body: "I reviewed the first version against consistency, clarity and affordance, a few peers reviewed it, and three of the business owners I'd interviewed worked through a 14-step task in the prototype. All three finished it, but not without trouble.",
          details: [
            "The owner with no finance background didn't know where to start after logging in, which led to onboarding with tutorial videos. Another liked the B2B and B2C export and repeating bills, and asked for bulk import from Excel. A third wanted Tally integration and automatic GST calculation.",
          ],
          bullets: [
            "The scan and home icons both looked active.",
            "Tabs were the wrong way to switch between Expense and Income.",
            "Nothing showed that the icon picker for a new category could be tapped.",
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
        { title: "Tally and Excel import", body: "Owners who tested it asked for bulk import, and the bigger businesses keep their books in Tally. Syncing with Tally would let them keep working where they already do." },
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
        exRow("Early ideas for two of these. A scanned receipt that is already in the ledger with a different amount, and entries saved on the phone while offline.", ex("future-match", "Matching receipts to the ledger"), ex("future-offline", "Working offline")),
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
        { title: "One notebook beat every article I read", body: "A real expense book and one auditor sheet showed me exactly which fields the form needed." },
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

// ---------- Block Studio screenshots ----------
// Exported from the project's Figma file at 2x. Bump when replaced. "launch-" is a real screenshot of the working product,
// "live-" is drawn in the launch layout, and "dropped-" shows an idea that was set aside in a decision.
const BS_VERSION = "2026-12-27b";

const bsSizes = {
  "custom": [2000, 1455],
  "theme": [2000, 1455],
  "accepted": [2000, 1455],
  "asks": [2000, 1455],
  "changes": [2000, 1455],
  "checks": [2000, 1455],
  "data": [2000, 1455],
  "ds-chat": [2000, 1455],
  "ds-approval": [2000, 1455],
  "building": [2000, 1455],
  "failed": [2000, 1455],
  "first-chat": [2000, 1300],
  "first-code": [2000, 1300],
  "flow-build": [2400, 1148],
  "flow-wireframes": [2400, 1423],
  "grid": [2000, 1455],
  "layout": [2000, 1455],
  "leave": [2000, 1455],
  "live-checks": [2000, 1455],
  "live-preview": [2000, 1455],
  "live-publish": [2000, 1455],
  "options": [2000, 1455],
  "popup": [2000, 1455],
  "proposed": [2000, 1455],
  "rejected": [2000, 1455],
  "review-changes": [1920, 1122],
  "review-spec": [1920, 1122],
  "rules": [2000, 1455],
  "save": [2000, 1455],
  "settings": [2000, 1455],
  "spec": [2000, 1455],
  "start": [2000, 1455],
  "stopped": [2000, 1455],
  "style": [2000, 1455],
  "voice": [2000, 1455],
  "idea-app": [2016, 1467],
  "idea-block": [2016, 1467],
  "dropped-full-photos": [2000, 1455],
  "dropped-os-switch": [2000, 1455],
  "launch-changes": [1440, 1048],
  "launch-designs": [1440, 1048],
  "launch-edit": [1440, 1048],
  "launch-files": [1440, 1048],
  "launch-proposed": [1440, 1048],
  "launch-rules": [1440, 1048],
  "launch-run": [1440, 1048],
  "launch-spec": [1440, 1048],
  "launch-spec-end": [1440, 1048],
} as const;

type BsShot = keyof typeof bsSizes;

const bs = (name: BsShot, label?: string): MediaFrame => ({ src: `/assets/block-studio/${name}.webp?v=${BS_VERSION}`, size: [...bsSizes[name]] as [number, number], label, ...(/^(flow|idea)-/.test(name) ? { browser: false } : {}) });
const bsRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row });
const bsDropped = (name: BsShot, label: string): MediaFrame => ({ ...bs(name, label), status: "dropped" });
const bsFinal = (name: BsShot, label: string): MediaFrame => ({ ...bs(name, label), status: "final" });
const bsLines = (alt: string, lines: number[], ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row, lines });
const bsShot = (alt: string, name: BsShot): MediaItem => ({ caption: "", alt, src: bs(name).src, size: bs(name).size });

const blockStudioDecisions: DecisionItem[] = [
  {
    title: "How people approve work they can't read",
    hook: "The agent writes code. The person who says yes to it usually can't read code.",
    before: [
      "In the launch version, the spec for one bundle holds 22 rules in five groups, such as “Picking products” and “Loading and failure”. The finished build then lists five parts, HTML, CSS, JS, Head and input fields, each marked “pending”. Someone from pre-sales could press Accept all without knowing what shoppers were about to see.",
    ],
    turningIntro: "There are two different things to check. Did the agent understand the offer, and did it build what was agreed? One button at the end can't answer both.",
    options: [
      {
        title: "Open every rule",
        body: "Nothing is hidden, so nobody can say they weren't told.",
        dropped: "It's too long to read. The one rule about the discount gets lost among the loading and animation rules.",
      },
      {
        title: "List the files and ask once",
        body: "Quick to design, and honest about what the agent made.",
        dropped: "Only a developer could give a real answer.",
      },
      {
        title: "Ask twice, in plain words",
        body: "First the rules, before anything is built. Then the result, with each change written as something the block now does.",
        chosen: true,
      },
    ],
    reasoning: [
      "This is worse for anyone in a hurry, because they stop twice. Developers lose a little too. The files sit behind View code instead of being the first thing on the card.",
    ],
    next: [
      "The first stop opens with four key points, such as “Picking 2 gives 10% off, picking 3 gives 15% off”. All 17 rules are still there, folded into four groups below.",
      "For the second, I replaced the five file names with four short lines, such as “Adds every picked product in one tap”. Accepting isn't final either, because Undo stays beside every accepted change.",
    ],
    result: ["A wrong discount can be caught while it is still a sentence, before it becomes a block in the brand's app."],
    media: [bsLines("Two dropped versions and the final one. A spec with every rule open. A finished build listed as five files marked pending. The final design, with four key points to approve before the build and plain changes to accept after it.", [2, 2], bsDropped("launch-rules", "A. Every rule open"), bsDropped("launch-proposed", "B. The files, marked pending"), bsFinal("spec", "C. Key points, before the build"), bsFinal("proposed", "C. The changes, after the build"))],
  },
  {
    title: "Which product photos the preview should use",
    hook: "A grey box can't show a brand how its own products will look.",
    before: [
      "In the launch version, a finished bundle shows grey boxes where the product photos should be, each with one letter in it. The layout is clear, but people have to imagine the rest.",
    ],
    turningIntro: "The brand already has photos of its products in Shopify, so the block can use them. Those photos are often uploaded large, though. Used as they are, they take over the phone, and large files are slower to load.",
    options: [
      {
        title: "Grey boxes",
        body: "Quick to load, and the layout always looks tidy.",
        dropped: "Nobody can tell how the block will look with real products in it.",
      },
      {
        title: "The brand's photos at full size",
        body: "Real products, with nothing extra to build.",
        dropped: "One photo fills most of the phone, and the other products drop out of view.",
      },
      {
        title: "The brand's photos, sized to fit",
        body: "Each photo is resized for the space it's shown in, so it stays sharp, loads quickly and leaves room for the rest.",
        chosen: true,
      },
    ],
    reasoning: ["This is worse for a brand with poor photos, because the preview shows them as they are. It's still better to notice that here than in the app."],
    next: [
      "I gave each photo a small square beside the name and price, so four products fit on one screen. In the two column design, the same photo is shown larger.",
      "Preview borrows sample products while the design is still being decided. In Edit, the brand's own products take their place, and a line under the phone says so, “With your products from Daily routine”.",
    ],
    result: ["Before publishing, people see the block with the same products and photos their shoppers will see."],
    media: [bsLines("Two dropped versions and the final one. Grey boxes with one letter in place of photos. A full size photo that fills the phone. The final design, with four products and a small photo beside each.", [3], bsDropped("launch-proposed", "A. Grey boxes"), bsDropped("dropped-full-photos", "B. Photos at full size"), bsFinal("settings", "C. Photos sized to fit"))],
  },
  {
    title: "Why the preview has no iOS and Android option",
    hook: "An option that changes nothing still makes people wonder what it changed.",
    before: [
      "A block runs on iPhone and Android, so one idea was a dropdown under the phone to switch between iOS and Android. It was debated and never built. The layout stays the same on both, and only the code behind it is different.",
    ],
    turningIntro: "A choice of two looks like two things to design. People would check both, find no difference and wonder why.",
    options: [
      {
        title: "A dropdown under the phone",
        body: "Shows that a block works on both iOS and Android.",
        dropped: "It adds a second check, with nothing new to find.",
      },
      {
        title: "One phone for both",
        body: "The block is designed once, and it runs on both.",
        chosen: true,
      },
    ],
    reasoning: [
      "This is worse for a developer who writes code for one platform only, because they can't see that platform on its own. That is a rare case, and most people using this screen will never have it.",
    ],
    next: ["I left the dropdown out, so nobody goes looking for a difference. Zoom, preview data and undo stayed, because each one changes what is on the phone."],
    result: ["Every control left in the toolbar does something people can see."],
    media: [bsRow("The dropped idea and the final design. The dropped idea has a dropdown under the phone, open on iOS with Android below it. The final design has the phone alone.", bsDropped("dropped-os-switch", "A. iOS and Android dropdown"), bsFinal("layout", "B. One phone for both"))],
  },
  {
    title: "One workspace for pre-sales and developers",
    hook: "Pre-sales may never open the code. Some developers open nothing else.",
    before: [
      "The same block may be described by someone in pre-sales and finished by a developer. The first design had a switch between Chat and Code. The working version went the other way and gave every tool a tab, five in all.",
    ],
    turningIntro: "With the switch, the chat disappeared as soon as the code opened. With five tabs, someone who doesn't code meets names like Diff and Playground that mean little to them. So how much should people have to ignore?",
    options: [
      {
        title: "Switch between chat and code",
        body: "The simplest screen, and the preview stays large.",
        dropped: "A developer couldn't ask the agent for a change while reading the code.",
      },
      {
        title: "Every tool in its own tab",
        body: "Nothing is hidden, and a developer saves a click.",
        dropped: "People who don't code would have to learn which tabs to avoid.",
      },
      {
        title: "Three tabs, with the code tools together",
        body: "Preview, Edit and Code. Files, changes and tests all sit inside Code.",
        chosen: true,
      },
    ],
    reasoning: ["This is worse for developers, who click once more to reach a test or a change. They open this screen knowing what they want. Someone building their first block doesn't."],
    next: [
      "I sorted every tool by who needs it. Design and the simple half of Playground became Edit. Files, Diff and the testing half became Code. The chat stays on the left in all three tabs, so either person can ask for a change.",
      "In Test, Run all tries the block against every rule approved in the spec. In the example, 16 of 17 pass, and the failed one explains what happened and offers to fix it.",
    ],
    result: ["In my design, a block can be finished in two tabs, and the same screen can be handed to a developer. The first release keeps all five, because the team wanted to launch soon. The plan is to move to the simpler layout later."],
    media: [bsLines("Two dropped layouts and the final one. The first design with the code open in place of the chat. The launch version with five tabs. The final design with three tabs, showing the preview and the tests inside Code.", [2, 2], bsDropped("first-code", "A. Chat or code, one at a time"), bsDropped("launch-files", "B. Five tabs"), bsFinal("accepted", "C. Three tabs, open on Preview"), bsFinal("checks", "C. The tests, inside Code"))],
  },
];

const blockStudio: CaseStudy = {
  slug: "superfans-block-studio",
  brand: "#915EE9",
  cardTitle: "Block Studio for Superfans",
  cardSummary: "An AI agent that builds custom blocks from a sentence, and shows every change in plain words before shoppers see it.",
  proof: "Built by the development team and getting ready for launch",
  tone: "violet",
  image: `/assets/block-studio/overview.webp?v=${BS_VERSION}`,
  imageClass: "project-image--framed",
  browserUrl: "superfans.io/dashboard · Block Studio",
  headline: "An AI agent that builds custom blocks for people who don't code",
  summary:
    "Superfans turns Shopify stores into shopping apps. When a brand signs up, the pre-sales team designs its app and adds custom blocks, such as a product bundle or a discount popup. Block Studio lets them describe a block in a chat, and an AI agent writes the code.",
  lead: [
    "The team was discussing several ways to bring AI into the product, and I was part of those discussions. The block editor was the idea that could launch first. I designed the path from the first message to the published block, with the chat on the left and the block taking shape on a phone beside it.",
    "The development team has built a working version, and it is getting ready for launch. The screens here are the design I suggest, so some details differ from the version going out first.",
  ],
  stats: [],
  product: {
    name: "Superfans",
    about: "Turns Shopify stores into shopping apps",
    logo: "/assets/companies/superfans.png",
    stats: [
      { value: "5,000+", label: "Shopify brands" },
      { value: "Under 3 min", label: "To build a block" },
      { value: "3 months", label: "Project duration" },
    ],
    links: [
      { label: "See it on Shopify", href: "https://apps.shopify.com/vajro" },
      { label: "Visit Superfans", href: "https://superfans.io" },
    ],
  },
  meta: [],
  hero: {
    caption: "Building a bundle builder in Block Studio, from the first message to the design, the spec, the build and the published block.",
    src: `/assets/videos/block-studio-tour.mp4?v=${BS_VERSION}`,
    poster: `/assets/videos/block-studio-tour.jpg?v=${BS_VERSION}`,
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "AI-written blocks didn't feel like the brand's own app",
      story: [
        {
          text: [
            "Some brands want something their app doesn't have yet. Developers used to code each custom block manually, and one block could take half a day or a full day. Later, AI coding tools wrote the code, and it was pasted into the dashboard's code editor.",
            "But those tools knew nothing about the brand's app, so the experience changed. A shopper scrolling through a polished app would reach a block that looked and behaved like it came from somewhere else. The fonts, colours and spacing were off, the buttons worked differently, and developers still had to step in to fix it.",
            "An agent inside the dashboard can start from the app's own style. It still has to understand the request, though. “Pick 3 products and save more” doesn't say what the discount is, or what happens when a product sells out, so the agent has to ask.",
          ],
        },
        {
          label: "What was at stake",
          text: "The block goes into the app that shoppers buy from. A wrong discount or a button that doesn't work costs the brand money. Customer-facing teams had already reported blocks that looked right in the dashboard but wrong in the app itself.",
        },
      ],
      mapping: [
        ["One sentence leaves a lot unsaid", "Ask for what's missing before building", "Too many questions and people give up"],
        ["Pasted blocks feel like a different app", "Start from the app's own colours, fonts and buttons", "Some brands want a different look"],
        ["Pre-sales can't check code", "Describe every change in plain words", "Developers still need every line"],
        ["Builds can stop or fail", "Always say what happened and what to do next", "Only part of the screen is free for messages"],
        ["Chat and preview share one screen", "Keep both visible the whole time", "Each gets a narrow space"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How one sentence becomes a product bundle",
      story: [
        {
          text: "**Naveen** runs a skincare brand's shopping app on Superfans. He wants shoppers to buy three products together, and he builds the block himself, without writing code. He describes the bundle, answers three short questions and compares two designs on the phone. He checks the rules before the agent builds anything, accepts the finished block, sees it with his own products and publishes it.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "Block Studio walkthrough. Naveen describes a bundle builder, answers the agent's questions, picks a design, approves the rules, accepts the finished block, checks it with his own products and publishes it.",
        src: `/assets/videos/block-studio-walkthrough.mp4?v=2026-12-27v`,
        poster: `/assets/videos/block-studio-walkthrough.webp?v=${BS_VERSION}`,
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "One clear choice at a time, from message to Publish",
      intro:
        "The version going out first and the screens I suggest follow the same four steps. Where I chose something different, both are shown. The launch screenshots come from the working product, and both sides show a product bundle.",
      items: [
        {
          area: "Ask",
          title: "A few questions, with an answer already picked",
          noticed: "A request like “pick 3 and save more” never says how much more. A blank text box would hand that problem back to the person asking.",
          did: "I gave each question a short list of answers with a likely one selected.",
          why: "Choosing from a list takes a second, and it also shows what the agent can do.",
          media: bsRow("The start of a chat with three suggestions, and the agent asking how the discount should work, with one answer selected.", bs("start", "First message"), bs("asks", "Questions")),
        },
        {
          area: "Design",
          title: "Less to read before picking a design",
          noticed: "The launch version shows four designs side by side. Every card also has tags, a description, colour dots, font details and contrast scores. That's a lot to take in, and the phone beside them stays empty.",
          did: "I cut it down to two designs. Each one has a picture, a name and a short line, and the selected design fills the phone.",
          why: "People can choose by looking, without knowing what a contrast score means. There is less choice at first, so “Suggest designs” brings more.",
          media: bsRow("Picking a design. The launch version has four detailed cards and an empty phone. My design has two simple cards, with the selected one on the phone.", bs("launch-designs", "Launch version"), bs("grid", "My design")),
        },
        {
          area: "Recover",
          title: "A failed build never leaves a blank phone",
          noticed: "Builds go wrong. A discount may be missing in Shopify, or a developer may leave a mistake in the code.",
          did: "When a build stops, the chat names the step and offers two ways forward. When new code breaks the block, the phone keeps the last version that worked and the chat links to the error.",
          why: "An empty screen can look like lost work.",
          media: bsRow("The preview keeping the last working version after a failed build, and a build that stopped at the discount rules with two ways to continue.", bs("failed", "Code mistake"), bs("stopped", "Build stopped")),
        },
        {
          area: "Edit",
          title: "One tab for every edit",
          noticed: "The launch version shows settings as small boxes in the chat, some with their text cut off. Later edits are split between two tabs, and Design names each part by its code, such as h2.bundle-title.",
          did: "I put both in one Edit tab, beside the phone. Settings holds the words, products and discounts at full width. Style lists the parts by plain names, such as Heading or Product card.",
          why: "People can find a part by what they see on the phone, and nobody has to work out which tab holds it.",
          media: bsLines("Editing a block. The launch version shows its settings and colours as small boxes in the chat, and its Design tab lists code names and pixel values. My Edit tab has Settings with full width fields, and Style with plain names.", [2, 2], bs("launch-spec", "Launch version, settings in the chat"), bs("launch-edit", "Launch version, Design tab"), bs("settings", "My design, Settings"), bs("style", "My design, Style")),
        },
        {
          area: "Test",
          title: "Test results anyone can read",
          noticed: "The launch version can write test cases and run them all at once. The results are written for developers, though. One failed line reads “.preview-note is missing or hidden”, and the panel offers no next step.",
          did: "I tied the tests to the rules people already approved, in the same groups and the same words. The failed rule opens by itself, says what happened on the phone and offers “Fix it for me”.",
          why: "The person who approved the rules can also understand the result. The cost falls on developers, who open Code and then Test to reach it.",
          media: bsRow("Test results. The launch version lists six cases with checks written in code terms, and one has failed. My design shows 16 of 17 rules passed, with the failed one explained and a button to fix it.", bs("launch-run", "Launch version, after Run all"), bs("checks", "My design, after the same test")),
        },
        {
          area: "Review",
          title: "What changed, before the code",
          noticed: "The launch Diff tab opens on lines of code spread over five files. For a new block nearly every line is green, and nothing says what the code does.",
          did: "I put a plain sentence above the code, such as “Adds a third discount tier for 4 products”, and listed only the files that changed. A removed line is red, and the line replacing it is green.",
          why: "A developer knows what to look for before reading. A new block still has every file to go through, so this helps most with later edits.",
          media: bsRow("Reviewing code. The launch Diff tab shows a new block in green across five files. My Changes view has one sentence above a short edit in two files.", bs("launch-changes", "Launch version, a new block"), bs("changes", "My design, a later edit")),
        },
        {
          area: "Publish",
          title: "One form, and only the fields that matter",
          noticed: "Naming a block, saving it and adding it to a page are one job in people's minds. The team's review also pointed out that a popup doesn't belong to a page, so asking for one makes no sense.",
          did: "I put the name, page, position and audience in one form, with Save as draft beside Publish. Popups and full screen blocks don't show the page field.",
          why: "A field that doesn't apply makes people stop and wonder what they should enter.",
          media: bsRow("The publish form for a block that sits on the product page, and the details of a popup, which has no page field.", bs("save", "Block on a page"), bs("popup", "Popup")),
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "Four choices about trust and control",
      items: blockStudioDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "Supernova, with new parts for an AI agent",
      intro:
        "The Superfans dashboard runs on Supernova, the design system I built alone, with around 1,500 components and variants. Block Studio's sidebar, buttons, inputs, chips and tabs came straight from it.",
      story: [
        {
          label: "What Block Studio added",
          text: "A conversation with an agent needed parts Supernova didn't have yet, such as a question card and a list of changes to approve. I designed those with the same type, colours and spacing, so they look like they were always there.",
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
        { title: "Chat", body: "Suggestions, sent messages, question cards and the message box. Each question shows an answer already picked." },
        { title: "Approval", body: "The spec with its key points, rules that fold, and one card for every change waiting for a yes." },
        { title: "Phone preview", body: "One phone with a clear state for empty, building and finished, so nobody wonders whether the agent is still working." },
      ],
      gallery: [
        bsLines(
          "The new parts in place on full screens. A chat with a question card, a spec with key points and folding rules, the phone while a block is building, and the finished block with its list of changes.",
          [2, 2],
          bs("ds-chat", "Chat, a question card"),
          bs("ds-approval", "Approval, the spec"),
          bs("building", "Phone preview, building"),
          bs("proposed", "Approval, the finished changes"),
        ),
      ],
      tokens: [
        { sample: "type", label: "Type", value: "Figtree, mostly at 12px and 14px to suit a narrow chat" },
        { sample: "color", label: "Colours", value: "Brand purple for the selected answer and the main button, grays for the rest" },
        { sample: "icons", label: "Icons", value: "The same outline icons as the rest of the dashboard" },
      ],
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "From a few early ideas to a version ready to launch",
      steps: [
        {
          label: "The idea",
          title: "Several ideas, and the one that could launch first",
          body: "The team was discussing different ways to bring AI into the product. I was part of those discussions and suggested a few ideas. In one, an agent reads a brand's website and builds the first version of its whole app. In another, people describe a single block and the agent builds just that.",
          details: ["The block editor could launch soonest and still be done properly. One block is small enough to check in one look, while a whole app has to get every screen right. So it went ahead first."],
          media: bsRow("Two early ideas as rough wireframes. One turns a website into a whole app. The other has a chat on the left and one block taking shape on a phone.", bs("idea-app", "The whole app, from a website"), bs("idea-block", "One block, the idea that went first")),
        },
        {
          label: "Wireframes",
          title: "Six ways to arrange the same four things",
          body: "A block editor needs a chat, a preview, the code and its files. Other code editors each fit them together differently. I compared six rough layouts as quick wireframes, so the discussion was about real screens and not descriptions.",
          details: ["Putting everything in one window was too cramped at 1280px wide. The fourth layout worked best because it keeps the preview large, and one side switches between chat and code."],
          media: bsShot("Six wireframes for the block editor. Everything at once, chat beside the code, preview in the centre, chat or code, which is marked as chosen, code and preview, and a full screen editor.", "flow-wireframes"),
        },
        {
          label: "Chat first",
          title: "The first design was mostly a conversation",
          body: "The first full screens followed that layout. People asked for a change, saw it on the phone, and pressed Keep or Undo. The code opened from a switch above the chat.",
          details: ["The development team wanted people to customise a block themselves and to see its code more easily. A chat with one switch didn't leave room for that, so the approach had to change."],
          media: bsRow("The first design. A chat with a finished change and the buttons Undo and Keep, and the same block with the code open in place of the chat.", bs("first-chat", "Chat"), bs("first-code", "Code")),
        },
        {
          label: "Working version",
          title: "More than 50 notes on something people could use",
          body: "The development team then built a working version, with questions, a spec to approve and five tabs. I went through it screen by screen, compared it with the design system I built for Superfans and wrote down everything that might confuse someone who doesn't code.",
          details: ["Many notes were about size and spacing. The bigger ones were about understanding. The spec was long and cut off some of its text, and a finished build listed file parts instead of what the block does. Fixing those two shaped the rest of my design."],
          media: bsRow("Two of the review notes, marked in red on the working version. The proposed changes list five parts marked pending, and the spec shows its settings in two narrow columns.", bs("review-changes", "Note on the changes"), bs("review-spec", "Note on the spec")),
        },
        {
          label: "Flow",
          title: "Following one block from start to finish",
          body: "Before refining any screen, I put the whole path in order, from the first message to the published block. Every screen had to answer one question, what does the person need to decide here?",
          details: ["One product bundle runs through all eight steps, with the same products, prices and discount. If a total or a name changed between two screens, I could spot the mistake straight away."],
          flow: [
            { icon: "describe", title: "Describe", body: "Say what the block should do.", then: "Checks the brand's store" },
            { icon: "answer", title: "Answer", body: "Fill in what the message left out.", then: "Suggests a likely answer" },
            { icon: "design", title: "Pick a design", body: "Compare two looks on the phone.", then: "Writes the rules for it" },
            { icon: "approve", title: "Approve the rules", body: "Check the offer before the build.", then: "Builds the block" },
            { icon: "accept", title: "Accept the block", body: "Read each change in plain words.", then: "Saves the changes" },
            { icon: "edit", title: "Edit", body: "Change words, products and discounts.", then: "Updates the phone" },
            { icon: "test", title: "Test", body: "See which rules pass.", then: "Fixes one that fails" },
            { icon: "publish", title: "Publish", body: "Choose the page and who sees it.", then: "Adds it to the app" },
          ],
        },
        {
          label: "Edge cases",
          title: "Drawing the bad days too",
          body: "Every step can go wrong, so I drew those screens as well. A build can stop, a change can be rejected, a product can sell out, and someone can leave without saving.",
          details: ["Each of these screens had to say what happened and what to do next. The shopper's side got the same care, with screens for a sold out product and a list that doesn't load."],
          media: bsRow("Two of the edge cases. A block after its changes were rejected, and the warning when someone leaves without saving.", bs("rejected", "Changes rejected"), bs("leave", "Leaving without saving")),
        },
        {
          label: "Simplify",
          title: "Taking out what people would have to work out",
          body: "I went back over my own layouts and reworked five of them. The tabs went down to three, the spec got shorter, and saving and publishing became one step.",
          details: ["The spec was the longest part. Both versions start with key points and fold the rules. The launch version then adds every setting, colour code and effect below them, so the button to approve sits far down. Mine folds those too, so the whole spec fits on one screen."],
          media: bsRow("The launch spec with its last rules open and the settings starting below them. My spec with its key points, every group folded and the approve button in view.", bs("launch-spec-end", "Launch version, part of the spec"), bs("spec", "My design, the whole spec")),
        },
        {
          label: "Team review",
          title: "Using the questions people asked",
          body: "The team reviewed the screens, and their questions led to one phone preview and a shorter popup form.",
          details: ["Another question was about showing the store's real products. I kept sample products for the first look, then added a choice of live store, sample data and an empty collection for testing."],
          media: bsRow("The test data view with a choice of live store, sample data and an empty collection, and the shorter details form for a popup.", bs("data", "Choosing the products"), bs("popup", "Shorter popup form")),
        },
        {
          label: "Launch version",
          title: "Bringing the ideas to the version going out first",
          body: "I went through my design and the working version side by side and listed what could move across without changing its layout. Clearer test results and a shorter publish form are now drawn for that version too.",
          details: ["I found the working version very detailed for someone who doesn't code, and I wanted something closer to a simple chat. The team wanted to launch soon, so the first release keeps its five tabs, and the simpler layout is the direction after that."],
          media: bsRow("Two screens drawn for the launch version. The results after Run all, and a short publish form.", bs("live-checks", "Results after Run all"), bs("live-publish", "Publish form")),
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What could come next",
      tag: "Not built yet",
      items: [
        { title: "Say it instead of typing it", body: "I designed a voice option. The mic opens a listening panel, and the words appear as they are heard, so people can check them before sending." },
        { title: "Choose the page first", body: "An idea from the team's review. If the agent knows the page before it starts, it can ask fewer questions." },
        { title: "An agent that fixes itself", body: "Another idea from the team. A debug mode where the agent finds a problem, tries a few fixes and shows what worked." },
      ],
      media: [{ caption: "", alt: "The voice option. Pressing the mic opens a listening panel with a moving sound wave, the words appear as they are spoken, and Stop and send puts them in the chat as a message.", src: `/assets/videos/block-studio-voice.mp4?v=${BS_VERSION}`, poster: `/assets/videos/block-studio-voice.webp?v=${BS_VERSION}`, size: [1794, 1306] }],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What designing around an AI agent taught me",
      items: [
        { title: "A person answers for the result", body: "AI can write the block, but a person has to trust it. So the screens that ask for approval got the most care, more than the ones that show off the AI." },
        { title: "Check the idea before the result", body: "A wrong rule is easy to fix in a sentence, and much harder to notice in a finished block." },
        { title: "Every control makes a promise", body: "If a switch changes nothing people can see, removing it helps more than explaining it." },
        { title: "A simpler version can come second", body: "I wanted something closer to a plain chat. The team wanted to launch soon, so I helped the first version where I could and saved the simpler layout for later." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "A complete design and a version ready to launch",
      intro: "The development team has built and tested Block Studio, and the launch comes next. My design covers everyone the block touches, from the person who asks for it to the shopper who uses it.",
      before: "Coded manually or pasted from an AI tool, then corrected to match the brand's app",
      beforeStat: { value: "1 day", label: "At most, for one custom block" },
      after: "Built in the app's own style, with the rules agreed first and every change in plain words",
      stat: { value: "Under 3 min", label: "For the agent to build a test bundle, before checks and edits" },
    },
  ],
};

// ---------- CartFlows AI screenshots ----------
// Exported from the project's Figma file. Bump this after every new export.
const CF_VERSION = "2026-12-28i";

const cfSizes = {
  "add-products": [2160, 1230],
  "brief": [2160, 1200],
  "choice": [2160, 1140],
  "colours": [2160, 1536],
  "credits": [2160, 1536],
  "design-library": [2160, 1536],
  "designs": [2160, 1536],
  "ds-suggest": [2560, 667],
  "ds-tracker": [2560, 1225],
  "editor": [2160, 1536],
  "failed": [2160, 1536],
  "first-choice": [1198, 611],
  "first-describe": [1198, 611],
  "first-start": [1198, 611],
  "first-structure": [1198, 611],
  "flow-design": [2400, 1200],
  "ideas": [2160, 1536],
  "layout": [2160, 1536],
  "lines": [2160, 1536],
  "live": [2160, 1536],
  "logo": [2160, 1536],
  "no-photos": [2160, 1536],
  "offer": [2160, 1536],
  "photo-changed": [2160, 1536],
  "photo-picked": [2160, 1536],
  "photos": [2160, 1536],
  "pick-checkout": [2160, 1536],
  "pick-upsell": [2160, 1536],
  "preview": [2160, 1536],
  "questions": [2160, 1230],
  "ready": [2160, 900],
  "regenerate": [2160, 1536],
  "report": [2160, 1140],
  "review": [2160, 1536],
  "section": [2160, 1536],
  "spectra-heading": [2160, 1536],
  "spectra-section": [2160, 1536],
  "split": [2160, 1140],
  "steps": [2160, 1200],
  "wireframes": [3104, 968],
} as const;

type CfShot = keyof typeof cfSizes;

const cf = (name: CfShot, label?: string): MediaFrame => ({ src: `/assets/cartflows-ai/${name}.webp?v=${CF_VERSION}`, size: [...cfSizes[name]] as [number, number], label });
const cfRow = (alt: string, ...row: MediaFrame[]): MediaItem => ({ caption: "", alt, row });
const cfShot = (alt: string, name: CfShot): MediaItem => ({ caption: "", alt, src: cf(name).src, size: cf(name).size });

const cartflowsDecisions: DecisionItem[] = [
  {
    title: "Why the AI makes the whole page",
    hook: "The same ready-made blocks kept showing up everywhere. I wanted the AI to make the whole page.",
    before: [
      "Spectra, the company's own page builder, has a Design Library with more than 150 ready-made blocks. I had designed them with designers from other teams. They were generic, and the same ones appeared in many places. My first version joined a few of them into a page, so it felt repeated too.",
    ],
    turningIntro: "I suggested that the AI should make every page in full. The team agreed that the old templates didn't suit this flow, and they liked how the funnel gets built. Their worry was what happens after that. Owners open a page in Spectra or Elementor to fix a heading, rewrite a line, swap a photo or move a button, and nobody was sure how they would do that on a page made by AI.",
    options: [
      {
        title: "Join ready-made blocks",
        body: "The AI picks a block for each section, as in my first version. Every page is easy to edit later.",
        dropped: "The blocks are generic, so many stores would end up with much the same page.",
      },
      {
        title: "Let the AI make the full page",
        body: "The owner picks a design, and the AI writes all six pages in it around their own products.",
        chosen: true,
      },
    ],
    reasoning: ["This is worse for the developers, because the AI has to write a page that Spectra and Elementor can still open. Ready-made blocks already do that."],
    next: [
      "I kept the look in the owner's hands. Nothing is built until they pick one of three designs. Each design covers the whole funnel and shows a sample product, and the owner can click through all six pages first. They add their own colours, logo and photos to the one they like, and the AI writes the pages from that.",
      "I also drew each finished page as separate Spectra blocks, so any one of them can be fixed without touching the rest.",
    ],
    result: ["The team was happy with the flow, and the developers took it up to explore how AI pages can be edited in Spectra and Elementor."],
    media: [cfRow("The dropped idea and the final design. In the dropped one, each section comes from the ready-made blocks in Spectra's Design Library, such as heroes, features, testimonials and pricing. In the final design, the owner picks one of three designs for the whole funnel, and the AI makes every page from it.", { ...cf("design-library", "A. Ready-made blocks"), status: "dropped" }, { ...cf("designs", "B. A full page by AI"), status: "final" })],
  },
  {
    title: "Why the AI writes a brief before it writes a page",
    hook: "Six pages built on one wrong guess means six pages to fix.",
    before: [
      "A funnel is a chain. The landing page promises an offer, the checkout charges for it, and the upsell builds on it. In the first design, the owner filled in one text box, pressed Next and watched a progress bar. If the AI had misread the offer, nobody would know until the pages were done.",
    ],
    turningIntro: "Checking six finished pages is slow, and most people would only read the first one properly. The misunderstanding has to be caught while it is still one line of text.",
    options: [
      {
        title: "Build straight from the answers",
        body: "The owner answers the questions and the pages start building.",
        dropped: "It feels faster, but the first chance to spot a wrong offer is after all six pages exist.",
      },
      {
        title: "One brief to check first",
        body: "Goal, product, audience, offer, brand and steps on a single screen. Each line can be edited, and it guides every page.",
        chosen: true,
      },
    ],
    reasoning: [
      "This is worse for an owner who wants the pages straight away, because one more screen comes first.",
    ],
    next: [
      "I kept the brief to six short lines, each with its own edit button. The offer reads like a sentence, “Subscription first, first box 20% off”, so a wrong one stands out.",
      "It also shows which steps the AI added by itself. The order bump, upsell and downsell carry a Suggested label and can be switched off, while the landing page, checkout and thank you page stay on.",
    ],
    result: ["The brief stays useful after the build. It is saved with the funnel, and later AI edits read from it."],
    media: [cfRow("The funnel brief with six lines that can each be edited, and the panel for switching suggested steps on or off.", cf("brief", "The brief"), cf("steps", "Funnel steps"))],
  },
  {
    title: "What happens when one page out of six fails",
    hook: "AI will fail sometimes. I had to decide how much of the funnel goes down with it.",
    before: ["The AI has six pages to write. A photo that doesn't load, or a slow connection, can stop any of them."],
    turningIntro: "An error for the whole build would throw away five good pages. Hiding the problem would be worse, because a broken upsell page is shown to someone who has just paid.",
    options: [
      {
        title: "Stop and start again",
        body: "One clear error message and one button.",
        dropped: "The owner loses finished pages, and may have to spend AI credits a second time.",
      },
      {
        title: "Finish the page anyway",
        body: "Fill the gap with a placeholder and carry on.",
        dropped: "Nobody may notice the placeholder until a shopper does.",
      },
      {
        title: "Set that page aside and keep the rest",
        body: "The page is marked in amber, says what went wrong, and offers three ways forward.",
        chosen: true,
      },
    ],
    reasoning: ["This is worse for someone who wants the AI to sort it out alone, because they have to choose. Each choice is safe though. Trying again, picking another layout or skipping the step all leave the other five pages as they are."],
    next: [
      "I wrote the message around the cause. “The starter kit photo did not load” tells the owner what to fix, and the page stops just before that section so nothing broken goes live.",
      "I used the same rule for bigger interruptions. Running out of AI credits keeps the brief, and the owner can build later, use templates or upgrade. Closing the browser keeps the build going.",
    ],
    result: ["A failure costs the owner one page and one decision, and the message names the exact cause."],
    media: [cfRow("The upsell page marked as needing attention, with the reason and options to try again, change the layout or skip. Beside it, the message for running out of AI credits, which keeps the brief.", cf("failed", "One page failed"), cf("credits", "Out of credits"))],
  },
  {
    title: "How much the AI can do without asking",
    hook: "Before launch a bad suggestion costs a minute. After launch it costs sales.",
    before: ["Once a funnel is live, the AI can see where shoppers drop off and which products go together. It could act alone."],
    turningIntro: "The page is now taking real money. A new headline or an extra offer is easy to add and hard to notice, and the owner is the one who answers for it.",
    options: [
      {
        title: "Improve pages automatically",
        body: "The AI changes a live page whenever it sees a better option.",
        dropped: "If sales fall, the owner has no idea what changed.",
      },
      {
        title: "Suggest, then wait",
        body: "Ideas appear inside the funnel, at the step they belong to. Nothing goes live until the owner reviews and adds it.",
        chosen: true,
      },
    ],
    reasoning: ["This is worse for a busy owner who would happily hand it over, because a good idea waits until they look at it. A setting to skip the question for live pages isn't offered at all, since it is the one that could do real damage."],
    next: [
      "I split the offer into what the AI may fill in and what it may not. It picks the enamel mug and writes the headline. The price field stays empty with the regular price below it, because only the owner decides what to charge.",
      "The same care applies to the owner's own work. If they ask the AI to rewrite a page they have edited by hand, “Keep my edits” is already selected.",
    ],
    result: ["The AI does the noticing and the writing. The owner keeps the decision."],
    media: [cfRow("A suggested offer for the thank you page, waiting for review with its price left empty, and the message that keeps manual edits when a page is written again.", cf("offer", "Reviewing an offer"), cf("regenerate", "Keeping manual edits"))],
  },
];

const cartflowsAi: CaseStudy = {
  slug: "cartflows-ai",
  brand: "#F06434",
  cardTitle: "CartFlows AI",
  cardSummary: "A funnel builder that asks a few questions, lets the owner pick a design, and builds all six pages of the funnel.",
  proof: "One brief, six funnel pages",
  tone: "peach",
  image: `/assets/cartflows-ai/layout.webp?v=${CF_VERSION}`,
  imageClass: "project-image--framed",
  browserUrl: "tallkettle.com/wp-admin · CartFlows",
  headline: "From adding a template to building the whole funnel with AI",
  summary:
    "CartFlows helps WooCommerce stores sell through funnels, a set of pages that takes a shopper from a product to a finished order. This is my design for an AI builder that makes the whole funnel, and helps the owner improve it after launch.",
  lead: [
    "Other products at Brainstorm Force, such as Spectra and Astra, were bringing in AI. The product manager, the developers and I talked about what it could do for CartFlows, and I was the only designer on it.",
    "My first version was a short wizard. The CEO found it very basic, because it only put ready-made blocks together and didn't feel like AI. So I suggested that the AI should make every page in full, and designed the builder around that.",
  ],
  stats: [],
  product: {
    name: "CartFlows",
    about: "Sales funnels for WooCommerce stores",
    logo: "/assets/products/cartflows-mark.webp",
    stats: [
      { value: "200K+", label: "Active installs" },
      { value: "1 brief", label: "Becomes a full funnel" },
      { value: "2 months", label: "Project duration" },
    ],
    links: [
      { label: "See it on WordPress", href: "https://wordpress.org/plugins/cartflows/" },
      { label: "Visit CartFlows", href: "https://cartflows.com" },
    ],
  },
  meta: [],
  hero: {
    caption: "Building a funnel in CartFlows AI, from describing the business to picking a design, adding colours, a logo and photos, checking the brief and launching six pages.",
    src: `/assets/videos/cartflows-ai-tour.mp4?v=${CF_VERSION}`,
    poster: `/assets/videos/cartflows-ai-tour.jpg?v=${CF_VERSION}`,
  },
  sections: [
    {
      kind: "problem",
      id: "the-problem",
      nav: "The Problem",
      eyebrow: "The Problem",
      title: "A template gives you a page, not a funnel",
      story: [
        {
          text: [
            "A funnel can have a landing page, a checkout, an order bump, an upsell, a downsell and a thank you page. Each one has to repeat the same offer in the same look, and each one asks for something different.",
            "CartFlows had around 50 templates, and store owners said in their reviews that they felt basic. My first AI design covered three of those six pages and stopped at the template too. The photos, prices and offers were still up to the owner, and so was working out what to fix once shoppers arrived.",
          ],
        },
        {
          label: "What was at stake",
          text: "These pages take payments. A weak headline loses a visitor, but a wrong price or a broken upsell reaches someone who has already trusted the store with a card.",
        },
      ],
      mapping: [
        ["Templates come with sample words and photos", "Use the owner's own products, colours and photos", "Some owners have no logo, colours or good photos yet"],
        ["Every page is written separately", "Keep one offer and one look across six pages", "Owners don't want to write a long brief"],
        ["AI output can be wrong", "Let owners catch mistakes early and cheaply", "Checking shouldn't take longer than writing"],
        ["The help ends at launch", "Keep suggesting improvements on live funnels", "Nothing on a live page changes without a yes"],
      ],
    },
    {
      kind: "journey",
      id: "walkthrough",
      nav: "Final Solution",
      eyebrow: "Final Solution",
      title: "How one bag of coffee becomes a complete funnel",
      story: [
        {
          text: "**Dinesh** runs Tall Kettle, a small coffee business. He wants people to subscribe to his House Blend, but he has no logo, no brand colours and only a few phone photos. He picks the AI builder, says what he sells, and adds his products in WooCommerce. He chooses House Blend and answers three short questions. Then he sees three designs for the whole funnel, each with a sample product in it. He clicks through the pages of one and picks it. He chooses a set of warm colours, a logo made from his business name, and a better photo of his own coffee bag. Every choice shows on the page straight away. He checks a short brief, and the AI builds all six pages. He checks the lines the AI guessed, then launches. Later, he opens the landing page in Spectra to make its heading smaller.",
        },
      ],
      video: {
        kind: "video",
        caption: "",
        alt: "CartFlows AI walkthrough. Dinesh describes his coffee business, adds his products in WooCommerce, answers three questions and picks one of three designs. He chooses colours, a logo and a better photo, checks the brief, watches the AI build six pages, launches the funnel and edits a heading in Spectra.",
        src: `/assets/videos/cartflows-ai-walkthrough.mp4?v=${CF_VERSION}`,
        poster: `/assets/videos/cartflows-ai-walkthrough.webp?v=${CF_VERSION}`,
      },
      lanes: [],
    },
    {
      kind: "solution",
      id: "solution",
      nav: "Solution Explanation",
      eyebrow: "Solution Explanation",
      title: "The AI types, and the owner makes the calls",
      items: [
        {
          area: "Describe",
          title: "A few short answers to start",
          noticed: "The first design had one large text box for the whole funnel. An empty box is hard to answer well, and a long form is easy to abandon.",
          did: "I asked for the business name, what it sells, and three things about the main product. Products are added in WooCommerce, where CartFlows already keeps them, so prices live in one place. An assistant beside the form speaks up when an answer changes the funnel, such as asking whether a subscription should come first.",
          why: "Short questions get better answers, and the AI never has to guess a price.",
          media: cfRow("A store with no products yet, with a button that opens WooCommerce to add them, and the three product questions with an assistant asking about the subscription.", cf("add-products", "Adding products"), cf("questions", "Three questions")),
        },
        {
          area: "Design",
          title: "Pick a design before anything is built",
          noticed: "If the AI went straight from the questions to the pages, the owner would only find out how the funnel looks after all six were written.",
          did: "I put the design first. The owner sees three that look nothing like each other, filled with sample products. They can open any of them, click through its six pages, and use the one they like.",
          why: "Choosing between finished designs is easier than describing a style, and nobody waits for pages they won't like.",
          media: cfRow("Three designs for the whole funnel, one dark with headphones, one light with a plant and one soft with a candle. Beside it, one design opened with its six pages listed on the left.", cf("designs", "Pick a design"), cf("preview", "Look through its pages")),
        },
        {
          area: "Brand",
          title: "No logo or colours needed to begin",
          noticed: "Many small stores start without a logo or brand colours. Asking for them too early would stop those owners on the first screen.",
          did: "I made both a choice instead of a requirement. The owner picks a ready set of colours and the page changes beside it. The AI then sets the business name as a logo in a few styles. Anyone with a brand can type their own colours or upload a logo.",
          why: "People can tell what they like when they see it on their own page, even if they can't describe it.",
          media: cfRow("The colour step with a warm brown set picked and the design in those colours beside it, and the logo step with three logos made from the name Tall Kettle.", cf("colours", "Pick colours"), cf("logo", "Pick a logo")),
        },
        {
          area: "Photos",
          title: "Better photos of the same product",
          noticed: "A good design looks bad with a dark phone photo in it, and most small stores don't have a photographer.",
          did: "I let the AI place the real product in a better setting. The owner sees three new photos beside their own and picks one. The screen asks them to check the label, and warns them if the AI has changed the product.",
          why: "Shoppers should receive what they saw in the photo, so only the setting changes.",
          media: cfRow("A coffee bag photo from WooCommerce that is too dark for a large space, and three photos made by AI with the bag in morning sunlight picked and shown in the design.", cf("photos", "The owner's photo"), cf("photo-picked", "Made with AI")),
        },
        {
          area: "Build",
          title: "Something to decide while the AI is writing",
          noticed: "Six pages take a few minutes to write, and a progress bar leaves the owner with nothing to do until then.",
          did: "I put the layout choices inside the wait. Each page starts with the layout from the chosen design, and the owner can switch to another before it is written. When a page is ready, any section can be given a new layout without touching the rest.",
          why: "The waiting time goes into choices only the owner can make.",
          media: cfRow("Picking a landing page layout with a live preview, and changing the layout of only the benefits section.", cf("layout", "Pick a layout"), cf("section", "Change one section")),
        },
        {
          area: "Launch",
          title: "The AI points out what it guessed",
          noticed: "AI can write a line such as “Direct from farms” that the owner never said. It sounds right, so it is easy to miss.",
          did: "I listed those lines on the review page, next to the six finished pages. The owner marks each one as true, changes it or removes it. Other open items show in amber, and only a missing payment method stops the launch.",
          why: "The owner answers for every claim on the page, so they should be the one to confirm it.",
          media: cfRow("The review page with all six pages and a list of checks, and a panel with three lines the AI wrote that the owner can confirm, change or remove.", cf("review", "Review"), cf("lines", "Lines to check")),
        },
        {
          area: "Edit",
          title: "Every part of the page opens in Spectra",
          noticed: "Once the AI has written a page, the changes left are usually small. A heading runs too long, a line sounds wrong, or a gap is too wide.",
          did: "I designed the finished page to open in Spectra. Each section is a container, and the prefix, heading, text, rating, buttons and photo inside it are separate blocks. The owner picks one from the list and changes only its words, size, colour or spacing.",
          why: "Owners who already build with Spectra know this editor, so they don't have to learn a new one to fix a page.",
          media: cfRow("A finished page open in Spectra. On the first screen the whole hero section is selected with its width and layout settings. On the second only the heading is selected, and its size is reduced so it fits on two lines.", cf("spectra-section", "Editing a section"), cf("spectra-heading", "Editing only the heading")),
        },
        {
          area: "Improve",
          title: "Edits that can be taken back",
          noticed: "Asking an AI for a better headline is only useful if the old one is still there when the new one is worse.",
          did: "In the editor, a request to the assistant changes only the selected section. The previous text stays in the chat, with Undo and Try Another beside it, and every version is kept in History.",
          why: "People try more ideas when going back is easy.",
          media: cfShot("The landing page open in Spectra, with the hero section selected and the AI assistant beside it. The assistant has written a new headline, shows the old one crossed out, and offers Undo and Try Another.", "editor"),
        },
        {
          area: "Learn",
          title: "One fix a week, with the reason beside it",
          noticed: "The first design stopped at the template. Once a funnel was live, working out what to change was left to the owner.",
          did: "I designed a weekly email with two numbers and one thing the AI noticed, such as shoppers on phones leaving at the checkout. If the owner isn't sure about an idea, a split test shows both versions to shoppers first.",
          why: "One clear fix is more likely to get done than a long list of advice.",
          media: cfRow("The weekly report with one finding and a button to apply the fix, and the split test settings with the current headline beside the one AI wrote.", cf("report", "Weekly report"), cf("split", "Split test")),
        },
      ],
    },
    {
      kind: "decisions",
      id: "critical-decisions",
      nav: "Decisions",
      eyebrow: "Critical Decisions",
      title: "Four decisions that shaped the builder",
      items: cartflowsDecisions,
    },
    {
      kind: "system",
      id: "design-system",
      nav: "Design System",
      eyebrow: "Design System",
      title: "ForceUI, with new parts for AI",
      intro:
        "The builder sits inside CartFlows, so it uses ForceUI, the same system as the other plugins in the family. AI needed a few parts the library didn't have, so I built them from the same colours, type and spacing. An indigo label points to the AI's work, and a dashed border means an offer isn't in the funnel yet.",
      levelsMedia: cfShot("Eighteen layout drawings, three for each of the six funnel pages.", "wireframes"),
      patterns: [
        { title: "Layout drawings", body: "Eighteen small drawings, three for each page, so layouts can be compared at a glance." },
        { title: "AI labels", body: "Anything the AI suggested or wrote is marked in indigo, apart from the orange used for the owner's actions." },
        { title: "Build tracker", body: "One row for all six pages, showing which are waiting, being written, ready or need attention." },
      ],
      gallery: [
        { ...cfShot("The build tracker in three states. Picking a layout for the order bump, writing the thank you page, and the upsell needing attention.", "ds-tracker"), browser: false, wide: true },
        { ...cfShot("Two kinds of suggestion. A weekly fix with the reason beside it, and an offer with a dashed border because it isn't part of the funnel yet.", "ds-suggest"), browser: false, wide: true },
      ],
      tokens: [
        { sample: "type", label: "Type", value: "Figtree in the plugin, and the store's own fonts in the preview" },
        { sample: "color", label: "Colours", value: "CartFlows' orange for actions, indigo for AI, amber for attention" },
        { sample: "icons", label: "Icons", value: "Outline icons, with one spark that always means AI" },
      ],
    },
    {
      kind: "process",
      id: "process",
      nav: "Process",
      eyebrow: "Process",
      title: "How I turned a basic wizard into an assisted builder",
      steps: [
        {
          label: "First design",
          title: "My first version was much smaller",
          body: "It was a wizard with a few steps. The owner named the store, picked a goal and described the funnel in one box. After a progress bar, they chose a structure for the landing, checkout and thank you pages.",
          details: ["The CEO found it very basic. It chose a few ready-made blocks and joined them into a page, so it didn't feel like AI was doing much. That feedback is where the new design began."],
          media: cfRow("Two screens from the first design. One text box to describe the whole funnel, and three grey page structures to choose from.", cf("first-describe", "Describe the funnel"), cf("first-structure", "Choose a structure")),
        },
        {
          label: "Rethink",
          title: "Listing what was still left to the owner",
          body: "I went through that first design and wrote down every job it left behind. The owner still had to add an upsell, set up offers, check the pages and work out what to improve later.",
          details: ["Those jobs became the plan for an assisted builder, where the AI does the work and the owner approves it. Templates are still there, and the AI option now says up front what it will use."],
          media: cfRow("The first screen of both designs, where the owner chooses between AI and templates. The new one lists what the AI will use.", cf("first-choice", "First design"), cf("choice", "New design")),
        },
        {
          label: "Structure",
          title: "Six parts, in the order an owner meets them",
          body: "I grouped the work into describe, design, build, launch, after launch, and editing a page. In Figma, each part has its main path on top and its side cases below, with a short reason under every step.",
          details: ["One coffee store runs through all six parts, with the same product, colours and offers. That makes it easy to see when one screen disagrees with another."],
          media: cfShot("Four steps from the Design part in Figma. The top row goes from colours and logo to photos, and the row below shows what happens when the owner already has them, has no photos, or the AI changes the product.", "flow-design"),
        },
        {
          label: "Layouts",
          title: "Three ways to build each page",
          body: "A design can be right for the store and still have one page that isn't. So each of the six pages has three layouts. The one from the chosen design is already selected, and the owner can switch to another.",
          details: ["Pages that belong together share one screen. The order bump is chosen with the checkout, and the downsell with the upsell. That gives the owner fewer screens to go through, and More Ideas opens the layouts that don't fit on it."],
          media: cfRow("Picking layouts two pages at a time. The checkout with its order bump, and the upsell with its downsell. The ones from the chosen design are already selected.", cf("pick-checkout", "Checkout and order bump"), cf("pick-upsell", "Upsell and downsell")),
        },
        {
          label: "Edge cases",
          title: "Nineteen screens for when things go differently",
          body: "Next to the main path I designed what happens when products have no photos, the AI changes something on the product, the credits run out, a page fails or a payment method is missing.",
          details: ["In each one the owner's work is kept, and there is always something to do next. One phone photo is enough to start, and someone who closes the browser gets an email once the funnel is ready."],
          media: cfRow("Two of the edge cases. Uploading photos when the products have none, and a warning that the AI added a kettle to the label, with a button to make the photo again.", cf("no-photos", "No photos yet"), cf("photo-changed", "The AI changed the label")),
        },
        {
          label: "Coming back",
          title: "Bringing people back to the funnel",
          body: "The build carries on without the owner, so I designed how they find their way back. The funnel list marks the new one as ready to review, and the same link goes out by email.",
          details: ["The new funnel sits in the same list as any other funnel. A small label shows it was built with AI, and nothing else about managing it changes."],
          media: cfShot("The funnel list with a message that the House Blend funnel is ready. Its row has a Built with AI label and a Review button.", "ready"),
        },
        {
          label: "Last pass",
          title: "Making every screen agree with the others",
          body: "Once the full path was on screen, I went through it from the first question to the live funnel, looking for places where two screens told the owner different things.",
          details: ["I found one that mattered. The AI was building six pages, but the brief listed five. I added the downsell to the brief, so the owner now approves every page before it is written, and finds the same six in the live funnel."],
          media: cfRow("The launch message for a funnel with six pages, and the same six on the funnel page with their numbers.", cf("live", "Funnel is live"), cf("ideas", "The live funnel")),
        },
      ],
    },
    {
      kind: "future",
      id: "future-scope",
      nav: "Future Scope",
      eyebrow: "Future Scope",
      title: "What I'd like to do next",
      tag: "Not done yet",
      items: [
        { title: "Make the setup shorter", body: "A lot happens before the first page appears. I would cut the steps down, and move the rest into the funnel page." },
        { title: "Put it in front of store owners", body: "I'd like to watch owners go from a product to a finished funnel, and see where they stop reading what the AI wrote." },
      ],
    },
    {
      kind: "learnings",
      id: "learnings",
      nav: "Learnings",
      eyebrow: "Learnings",
      title: "What designing an AI builder taught me",
      items: [
        { title: "The first draft is the easy part", body: "Most of the design work went into checking, changing and undoing what the AI made." },
        { title: "Waiting is time to design for", body: "A slow step feels shorter when there is a real choice to make during it." },
        { title: "Some things stay manual", body: "Prices and live pages belong to the owner, even when the AI has a good idea." },
        { title: "AI has to beat the template", body: "The first wizard could start a funnel, but so could a template. The AI only earns its place when it takes work off the owner." },
      ],
    },
    {
      kind: "outcome",
      id: "outcome",
      nav: "Outcome",
      eyebrow: "Outcome",
      title: "A full plan for AI in CartFlows",
      intro: "It takes a store from one product to a complete funnel, and keeps helping the owner after launch. The team was happy with the flow, and the developers took it up to explore the build.",
      before: "A short wizard that set up three pages from a template and left the rest to the owner",
      beforeStat: { value: "3", label: "Page types in the first design" },
      after: "A builder that covers the whole funnel, from the first question to the next offer",
      stat: { value: "6", label: "Pages built from one brief" },
    },
  ],
};

const allCaseStudies: CaseStudy[] = [blockStudio, superfansSocialFeed, cartflowsAi, cartAbandonment, modernCart, expenzo];

// VITE_SHOW_HIDDEN=1 npx vite build makes a local build with the hidden ones in it, for checking.
const showHidden = import.meta.env?.DEV || import.meta.env?.VITE_SHOW_HIDDEN === "1";
export const hiddenStudies = showHidden ? [] : allCaseStudies.filter((study) => study.hidden).map((study) => study.slug);
export const caseStudies = allCaseStudies.filter((study) => !hiddenStudies.includes(study.slug));

