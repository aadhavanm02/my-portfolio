// Skills page content. Every proof points at a real case study section,
// so the page reads as evidence rather than a list of claims.
// `study` is a case study slug and `section` is that section's id (see caseStudies.ts).
// A Playground proof uses the project's id from playground.ts and an empty `section`.

import { hiddenStudies } from "./caseStudies";

export type SkillGroup = "Research & Strategy" | "UX & Interaction" | "Visual & Systems" | "AI & Prototyping" | "Delivery & Collaboration";

export type SkillVisual =
  | "nav"
  | "interaction"
  | "chart"
  | "layers"
  | "research"
  | "cart"
  | "options"
  | "timeline"
  | "devices"
  | "writing"
  | "moderation"
  | "onboarding"
  | "qa"
  | "interview"
  | "testing"
  | "mobile"
  | "journey"
  | "checkout"
  | "states"
  | "contrast"
  | "ai"
  | "control"
  | "prototype"
  | "code";

export type SkillProof = {
  study: string;
  section: string;
  sectionLabel: string;
  text: string;
};

export type Skill = {
  id: string;
  name: string;
  group: SkillGroup;
  definition: string;
  visual: SkillVisual;
  proofs: SkillProof[];
};

export const skillGroups: SkillGroup[] = [
  "Research & Strategy",
  "UX & Interaction",
  "Visual & Systems",
  "AI & Prototyping",
  "Delivery & Collaboration",
];

const allSkills: Skill[] = [
  {
    id: "end-to-end-design",
    name: "End-to-end product design",
    group: "Research & Strategy",
    definition: "Taking a product from the first question to the screens people use, and staying with it after handoff.",
    visual: "journey",
    proofs: [
      { study: "superfans-block-studio", section: "process", sectionLabel: "Process", text: "Suggested an AI block editor, then designed the path from the first message to the published block." },
      { study: "superfans-social-feed", section: "process", sectionLabel: "Process", text: "Took Social Feed from the PM's spec through two releases, brand demos and design QA." },
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Picked one problem out of 18, then took it from interviews to a tested prototype on my own." },
      { study: "cart-abandonment-recovery", section: "process", sectionLabel: "Process", text: "Designed every page of the admin before development began, so they all share one navigation and one layout." },
    ],
  },
  {
    id: "user-research",
    name: "User interviews",
    group: "Research & Strategy",
    definition: "Talking to the people who have the problem, and looking at what they use today.",
    visual: "interview",
    proofs: [
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Interviewed five business owners, from a printing company to a 40-room hostel, about how they keep their books." },
      { study: "expenzo", section: "critical-decisions", sectionLabel: "Decision 01", text: "Built the expense form from the columns in an owner's handwritten book and their auditor's sheet." },
    ],
  },
  {
    id: "usability-testing",
    name: "Usability testing",
    group: "Research & Strategy",
    definition: "Watching people use a design, then fixing what got in their way.",
    visual: "testing",
    proofs: [
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Gave three owners a 14-step task. All three finished it, and where they struggled showed me what to fix." },
      { study: "expenzo", section: "critical-decisions", sectionLabel: "Decision 03", text: "Testers couldn't tell what Add Manually did during a scan, so it now appears only when a scan fails." },
    ],
  },
  {
    id: "competitive-research",
    name: "Competitive research",
    group: "Research & Strategy",
    definition: "Learning what already exists, and where the gaps are, before deciding what to build.",
    visual: "research",
    proofs: [
      { study: "modern-cart", section: "process", sectionLabel: "Process", text: "Installed five competing cart plugins and used each one as a store owner would." },
      { study: "superfans-social-feed", section: "process", sectionLabel: "Process", text: "Found that every competitor let brands post, but none let shoppers. That gap became the direction." },
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Used five expense apps. Only one scanned receipts, and none exported a file ready for GST." },
    ],
  },
  {
    id: "product-thinking",
    name: "Product thinking",
    group: "Research & Strategy",
    definition: "Weighing what the user needs against what the business needs, and knowing who a choice is worse for.",
    visual: "cart",
    proofs: [
      { study: "superfans-block-studio", section: "critical-decisions", sectionLabel: "Decision 03", text: "Took out the iOS and Android switch, because it changed nothing people could see." },
      { study: "cart-abandonment-recovery", section: "critical-decisions", sectionLabel: "Decision 04", text: "Weighed the emails a store collects against the shoppers it might lose, and let owners choose." },
      { study: "modern-cart", section: "critical-decisions", sectionLabel: "Decision 02", text: "Turned the empty cart into product suggestions, kept small so shoppers ready to pay aren't slowed down." },
      { study: "superfans-social-feed", section: "critical-decisions", sectionLabel: "Decision 02", text: "Improved the post view instead of redesigning it, so the feature could ship on time." },
    ],
  },
  {
    id: "information-architecture",
    name: "Information architecture",
    group: "UX & Interaction",
    definition: "Structuring a product so people find things where they expect them, and so it has room to grow.",
    visual: "nav",
    proofs: [
      { study: "superfans-block-studio", section: "critical-decisions", sectionLabel: "Decision 04", text: "Sorted every tool by who needs it, so people who don't code can finish a block in two of the three tabs." },
      { study: "cart-abandonment-recovery", section: "critical-decisions", sectionLabel: "Decision 01", text: "Compared four ways to place reports and chose a dropdown, so a new report never crowds the top bar." },
      { study: "modern-cart", section: "solution", sectionLabel: "Solution", text: "Regrouped scattered settings into five tabs, each with one job." },
    ],
  },
  {
    id: "interaction-design",
    name: "Interaction design",
    group: "UX & Interaction",
    definition: "Choosing the right pattern for the moment, whether a quick edit, a detailed read or a small action.",
    visual: "interaction",
    proofs: [
      { study: "cartflows-ai", section: "solution", sectionLabel: "Solution", text: "Put the layout choices inside the wait, so owners have something to decide while the AI writes." },
      { study: "cart-abandonment-recovery", section: "critical-decisions", sectionLabel: "Decision 02", text: "Moved Email Logs from a narrow drawer to a full page, because it's a detailed read and not a quick edit." },
      { study: "expenzo", section: "critical-decisions", sectionLabel: "Decision 02", text: "Moved receipt scanning to the background with a notification, so owners never wait on a pop-up." },
      { study: "superfans-social-feed", section: "critical-decisions", sectionLabel: "Decision 04", text: "Took access controls through four versions, until each question fit in one dropdown." },
    ],
  },
  {
    id: "mobile-app-design",
    name: "Mobile app design",
    group: "UX & Interaction",
    definition: "Designing for a phone in someone's hand, where every tap and every wait counts.",
    visual: "mobile",
    proofs: [
      { study: "expenzo", section: "solution", sectionLabel: "Solution", text: "Designed an expense app for business owners, with scanning one tap from home." },
      { study: "superfans-social-feed", section: "solution", sectionLabel: "Solution", text: "Designed a short video feed inside brand apps, where shoppers watch, buy, comment and post." },
    ],
  },
  {
    id: "ecommerce-design",
    name: "E-commerce & checkout",
    group: "UX & Interaction",
    definition: "Helping shoppers move from looking to buying, without getting in their way.",
    visual: "checkout",
    proofs: [
      { study: "cartflows-ai", section: "solution", sectionLabel: "Solution", text: "Designed a funnel builder that covers six pages, from the landing page to the thank you page." },
      { study: "modern-cart", section: "solution", sectionLabel: "Solution", text: "Designed the cart shoppers use, with a tidier coupon field and an order summary that shows savings." },
      { study: "superfans-social-feed", section: "solution", sectionLabel: "Solution", text: "Put product tags inside the feed, so a shopper can buy from the video they're watching." },
      { study: "cart-abandonment-recovery", section: "solution", sectionLabel: "Solution", text: "Designed the emails, popups and reports stores use to win back abandoned carts." },
    ],
  },
  {
    id: "edge-cases",
    name: "Edge cases & error states",
    group: "UX & Interaction",
    definition: "Designing what happens when things go wrong, not only when they go right.",
    visual: "states",
    proofs: [
      { study: "cartflows-ai", section: "critical-decisions", sectionLabel: "Decision 03", text: "When one of six pages fails, the other five stay as they are and the message names the cause." },
      { study: "expenzo", section: "solution", sectionLabel: "Solution", text: "When a receipt won't scan, the owner can retake it or type it in, with the photo already attached." },
      { study: "superfans-social-feed", section: "process", sectionLabel: "Process", text: "Covered files that are too large or the wrong type, and every state a post goes through after sharing." },
      { study: "shortlist", section: "", sectionLabel: "Playground", text: "Mapped more than 40 edge cases for a job app, like a referral that never gets a reply." },
    ],
  },
  {
    id: "trust-safety",
    name: "Community & moderation",
    group: "UX & Interaction",
    definition: "Giving people room to take part, and brands a way to step in.",
    visual: "moderation",
    proofs: [
      { study: "superfans-social-feed", section: "critical-decisions", sectionLabel: "Decision 03", text: "Designed a review list where reported comments are hidden and one labelled dropdown decides what comes back." },
      { study: "superfans-social-feed", section: "solution", sectionLabel: "Solution", text: "Let brands choose who can view, post and comment, with clear restricted states in the app." },
    ],
  },
  {
    id: "feature-onboarding",
    name: "Onboarding",
    group: "UX & Interaction",
    definition: "Helping people start, or discover something new, right where they already are.",
    visual: "onboarding",
    proofs: [
      { study: "cartflows-ai", section: "solution", sectionLabel: "Solution", text: "Let owners start with no logo, colours or good photos, because the AI helps make them on the way." },
      { study: "superfans-social-feed", section: "solution", sectionLabel: "Solution", text: "Put a feed icon on the product page, so shoppers can post with the product already tagged." },
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Added short tutorial videos after an owner with no finance background didn't know where to start." },
    ],
  },
  {
    id: "ux-writing",
    name: "UX writing",
    group: "UX & Interaction",
    definition: "Choosing words that guide people, and letting products speak in their own voice.",
    visual: "writing",
    proofs: [
      { study: "superfans-block-studio", section: "critical-decisions", sectionLabel: "Decision 01", text: "Replaced a list of file names with plain lines, such as “Adds every picked product in one tap.”" },
      { study: "modern-cart", section: "walkthrough", sectionLabel: "Walkthrough", text: "Made the cart's words editable, filled in with sensible defaults, so each store sounds like itself." },
      { study: "modern-cart", section: "critical-decisions", sectionLabel: "Decision 02", text: "Reworded the empty cart to “Your Cart Is Empty, Let's Fix That,” with a product shoppers can add or ignore." },
    ],
  },
  {
    id: "design-systems",
    name: "Design systems",
    group: "Visual & Systems",
    definition: "Building shared parts so products look and behave like one family.",
    visual: "layers",
    proofs: [
      { study: "superfans-block-studio", section: "design-system", sectionLabel: "Design System", text: "Added chat, approval and phone preview parts to Supernova, so an AI agent fits the same dashboard." },
      { study: "superfans-social-feed", section: "design-system", sectionLabel: "Design System", text: "Built Supernova alone, around 1,500 components and variants that the Superfans dashboard runs on." },
      { study: "modern-cart", section: "design-system", sectionLabel: "Design System", text: "Helped build ForceUI, used it from atoms to templates, and knew when to bend one of its rules." },
      { study: "expenzo", section: "design-system", sectionLabel: "Design System", text: "Set up text styles, colours and components from scratch, with green and red kept for money in and out." },
    ],
  },
  {
    id: "data-visualization",
    name: "Dashboards & data",
    group: "Visual & Systems",
    definition: "Turning numbers into something people can act on at a glance.",
    visual: "chart",
    proofs: [
      { study: "cartflows-ai", section: "solution", sectionLabel: "Solution", text: "Kept the weekly report to two numbers and one fix, with the reason beside it." },
      { study: "cart-abandonment-recovery", section: "critical-decisions", sectionLabel: "Decision 03", text: "Chose a fixed chart comparing two numbers over one that changed with a hidden click." },
      { study: "cart-abandonment-recovery", section: "solution", sectionLabel: "Solution", text: "Put open and click rates beside each follow-up email, so owners can see which ones work." },
      { study: "expenzo", section: "solution", sectionLabel: "Solution", text: "Designed analytics with a weekly chart and filters that match what accountants ask for." },
    ],
  },
  {
    id: "responsive-design",
    name: "Responsive design",
    group: "Visual & Systems",
    definition: "Making one design hold up on every screen, not just the one it was drawn on.",
    visual: "devices",
    proofs: [
      { study: "modern-cart", section: "critical-decisions", sectionLabel: "Decision 03", text: "Designed the popup cart for desktop, tablet and mobile, with one suggested product on small screens." },
      { study: "library", section: "", sectionLabel: "Playground", text: "Opened a book as two pages on a laptop and one on a phone, so the text never gets small." },
    ],
  },
  {
    id: "accessibility",
    name: "Accessibility",
    group: "Visual & Systems",
    definition: "Making sure more people can read it, reach it and use it.",
    visual: "contrast",
    proofs: [
      { study: "superfans-social-feed", section: "design-system", sectionLabel: "Design System", text: "Marked every colour swatch in Supernova with its AA or AAA contrast." },
      { study: "strip", section: "", sectionLabel: "Playground", text: "Cut setup to a single scan for someone at 60, in English, Tamil and Hindi." },
    ],
  },
  {
    id: "ai-product-design",
    name: "AI product design",
    group: "AI & Prototyping",
    definition: "Designing products where AI does the heavy work, and asks when it isn't sure.",
    visual: "ai",
    proofs: [
      { study: "superfans-block-studio", section: "solution", sectionLabel: "Solution", text: "Designed an agent that turns a sentence into a custom block, after a few questions with answers already picked." },
      { study: "cartflows-ai", section: "critical-decisions", sectionLabel: "Decision 02", text: "Added a six-line brief before the build, so a wrong guess is caught before six pages are written from it." },
      { study: "strip", section: "", sectionLabel: "Playground", text: "A photo of a prescription becomes a plan, and anything unclear is asked as one question." },
    ],
  },
  {
    id: "trust-in-ai",
    name: "Trust & control in AI",
    group: "AI & Prototyping",
    definition: "Deciding what AI may do alone, what needs a yes, and how people take it back.",
    visual: "control",
    proofs: [
      { study: "superfans-block-studio", section: "critical-decisions", sectionLabel: "Decision 01", text: "People approve the rules before the build and the changes after it, both in plain words." },
      { study: "cartflows-ai", section: "critical-decisions", sectionLabel: "Decision 04", text: "AI writes the offer and leaves the price empty, because only the owner decides what to charge." },
      { study: "shortlist", section: "", sectionLabel: "Playground", text: "AI suggests resume edits that people accept or reject one by one, and it never invents experience." },
      { study: "quanvas", section: "", sectionLabel: "Playground", text: "Nothing is searched until the person taps Look up, so the app never guesses wrong on a private note." },
    ],
  },
  {
    id: "prototyping",
    name: "Prototyping",
    group: "AI & Prototyping",
    definition: "Making an idea real enough to react to, before anyone builds it.",
    visual: "prototype",
    proofs: [
      { study: "superfans-block-studio", section: "process", sectionLabel: "Process", text: "Compared six editor layouts as quick wireframes, so the discussion was about real screens." },
      { study: "superfans-social-feed", section: "process", sectionLabel: "Process", text: "Made a Figma prototype in each brand's own colours and videos. More than 20 brands signed up." },
      { study: "expenzo", section: "process", sectionLabel: "Process", text: "Built a prototype complete enough for owners to work through 14 steps on their own." },
    ],
  },
  {
    id: "working-prototypes",
    name: "Building in code",
    group: "AI & Prototyping",
    definition: "Taking an idea past Figma, into something people can open and use.",
    visual: "code",
    proofs: [
      { study: "quanvas", section: "", sectionLabel: "Playground", text: "Built a note-taking app with live look-ups, recipes and answers about photos." },
      { study: "library", section: "", sectionLabel: "Playground", text: "Built a 3D library that runs in the browser, on a laptop and on a phone." },
    ],
  },
  {
    id: "stakeholder-collaboration",
    name: "Working with PMs & devs",
    group: "Delivery & Collaboration",
    definition: "Bringing clear options and trade-offs, so decisions are easy to make together.",
    visual: "options",
    proofs: [
      { study: "superfans-block-studio", section: "process", sectionLabel: "Process", text: "Wanted a simpler layout than the first release had time for, so I helped that version and kept mine for later." },
      { study: "superfans-social-feed", section: "critical-decisions", sectionLabel: "Decision 03", text: "Argued for tick and cross buttons, then designed the PM's dropdown once it was clearly the better call." },
      { study: "modern-cart", section: "critical-decisions", sectionLabel: "Decision 01", text: "Proposed showing Pro features locked. The team chose to hide them, and I designed that version." },
      { study: "cart-abandonment-recovery", section: "critical-decisions", sectionLabel: "Decision 02", text: "Laid out one cart's full data to settle a disagreement with the PM and developers." },
    ],
  },
  {
    id: "shipping",
    name: "Shipping under a deadline",
    group: "Delivery & Collaboration",
    definition: "Deciding what “done” means when time is short, and keeping developers unblocked.",
    visual: "timeline",
    proofs: [
      { study: "modern-cart", section: "process", sectionLabel: "Process", text: "Took an unreleased build to launch in one week, logging 20 to 30 issues with screenshots." },
      { study: "modern-cart", section: "process", sectionLabel: "Process", text: "Wrote about 15 Jira tickets after launch, each matched to its own section in Figma." },
    ],
  },
  {
    id: "design-qa",
    name: "Design QA",
    group: "Delivery & Collaboration",
    definition: "Checking the built product against the designs until the details match.",
    visual: "qa",
    proofs: [
      { study: "superfans-block-studio", section: "process", sectionLabel: "Process", text: "Went through a working version screen by screen and wrote more than 50 notes." },
      { study: "superfans-social-feed", section: "process", sectionLabel: "Process", text: "Compared every built screen with its design and logged each issue with a screenshot." },
    ],
  },
];

// A hidden case study takes its proofs off the Skills page with it.
export const skills: Skill[] = allSkills
  .map((skill) => ({ ...skill, proofs: skill.proofs.filter((proof) => !hiddenStudies.includes(proof.study)) }))
  .filter((skill) => skill.proofs.length > 0);
