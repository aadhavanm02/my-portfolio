// About page content.
// Anything set to `null` or marked `placeholder: true` shows as a "to be added" slot,
// so the layout is ready and only the details need filling in.

export type AboutFact = { label: string; value: string | null };

// A tag on a work entry. Tags take the company's color.
export type WorkTag = { label: string };

export type WorkItem = {
  period: string;
  title: string;
  place: string;
  // The company's brand color, taken from its logo. Its tags use it too. Left out, it stays neutral.
  color?: string;
  // The company's logo (public/assets/companies/). Left out, its initial shows instead.
  logo?: string;
  // The logo is already a filled square app icon, so it fills the whole mark.
  logoFills?: boolean;
  body?: string;
  tags?: WorkTag[];
};

export type EducationItem = { period: string; school: string; degree: string };

export type Hobby = { title: string; body: string; icon: "sketch" | "chess" | "camera" | "travel" };


export const about = {
  // Shown large at the top of the page.
  headline: "I design products people can understand at a glance, and systems teams can build on.",
  intro:
    "I'm Aadhavan, a Product Designer at Superfans.io with 4+ years of experience. Before that, I spent three years at Brainstorm Force designing WordPress and WooCommerce products used by hundreds of thousands of stores, from Astra and Spectra to CartFlows, ModernCart and Cart Abandonment Recovery.",
  // Put a photo in public/assets (e.g. /assets/aadhavan.jpg) and set it here.
  photo: "/assets/aadhavan.jpg" as string | null,
  facts: [
    { label: "Role", value: "Product Designer" },
    { label: "Experience", value: "4+ years" },
    { label: "Currently", value: "Superfans.io" },
    { label: "Based in", value: "Chennai, India" },
  ] satisfies AboutFact[],
  work: [
    {
      period: "Aug 2025 to Present",
      title: "Product Designer",
      place: "Superfans.io",
      color: "#915EE9",
      logo: "/assets/companies/superfans.png",
      logoFills: true,
      body: "Redesigning the merchant dashboard of a no-code mobile app builder used by 5,000+ Shopify brands, and building its design system across web, iOS and Android.",
      tags: [
        { label: "Merchant dashboard" },
        { label: "Design system" },
        { label: "Social Feed" },
        { label: "Push notifications" },
      ],
    },
    {
      period: "Sep 2022 to Aug 2025",
      title: "Product Designer",
      place: "Brainstorm Force",
      color: "#0279BB",
      logo: "/assets/companies/brainstorm-force.png",
      body: "Designed for Astra and Spectra, then the CartFlows family, redesigning Cart Abandonment Recovery, launching ModernCart and helping build ForceUI.",
      tags: [
        { label: "Astra" },
        { label: "Spectra" },
        { label: "CartFlows" },
        { label: "ModernCart" },
        { label: "Cart Abandonment Recovery" },
        { label: "ForceUI" },
      ],
    },
    {
      period: "May 2021 to Oct 2021",
      title: "UI/UX Designer, intern",
      place: "Indie Spirit Technologies",
      color: "#00164E",
      logo: "/assets/companies/indie-spirit.png",
    },
    {
      period: "Nov 2020 to Apr 2021",
      title: "Graphic Designer, intern",
      place: "Tactii",
    },
  ] satisfies WorkItem[],
  education: [
    {
      period: "Aug 2018 to Jun 2022",
      school: "St. Joseph's College of Engineering, Tamil Nadu",
      degree: "B.E. Computer Science Engineering",
    },
  ] satisfies EducationItem[],
  hobbies: [
    { title: "Travelling", body: "New places, new routines, and a camera roll full of them.", icon: "travel" },
    { title: "Photography", body: "Practice in framing, light and noticing details.", icon: "camera" },
    { title: "Sketching", body: "Where most ideas start, before any pixels.", icon: "sketch" },
    { title: "Chess", body: "Thinking a few moves ahead, on the board and in flows.", icon: "chess" },
  ] satisfies Hobby[],
  // Travel photos for the gallery. Add files to public/assets/travel/ and list them here.
  // Until then the gallery shows empty frames.
  travel: [] as Array<{ src: string; caption: string; size: [number, number] }>,
};
