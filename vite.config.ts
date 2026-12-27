import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { caseStudies, hiddenStudies } from "./src/caseStudies";
import { playgroundItems } from "./src/playground";

// The live site only loads its own files. Anything injected from elsewhere is refused.
// Added at build time only, because the dev server needs inline scripts.
// Microsoft Clarity (visitor analytics) is the one outside service allowed in.
const clarity = "https://*.clarity.ms https://c.bing.com";
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' ${clarity}`,
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  `img-src 'self' data: blob: ${clarity}`,
  "media-src 'self' blob:",
  `connect-src 'self' ${clarity} https://portfolio-clarity-stats.aadhavanm8.workers.dev`,
  "frame-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "upgrade-insecure-requests",
].join("; ");

function securityHeaders(): Plugin {
  return {
    name: "security-headers",
    apply: "build",
    transformIndexHtml(html) {
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />
    <meta http-equiv="Content-Security-Policy" content="${contentSecurityPolicy}" />
    <meta name="referrer" content="strict-origin-when-cross-origin" />`,
      );
    },
  };
}

// GitHub Pages only knows the files it is given. Without a copy of the page at each address, every page
// but the home page is answered by 404.html with a "not found" status: it still shows, but search
// engines and speed tests treat it as missing. A copy per page makes each one a normal page.
function pageCopies(): Plugin {
  // Each page's link preview: its own title, description and image (public/og, made by scripts/og-cards.mjs).
  const pages: Array<[string, string, string]> = [
    ["skills", "Skills | Aadhavan M", "Skills behind carts, feeds and dashboards, with the projects that show each one."],
    ["playground", "Playground | Aadhavan M", "Ideas I turned into working apps, from a chess table to a neighbourhood library."],
    ["about", "About | Aadhavan M", "I design products people can understand at a glance, and systems teams can build on."],
    ...caseStudies.map((study): [string, string, string] => [`work/${study.slug}`, `${study.cardTitle} | Aadhavan M`, study.headline]),
    ...playgroundItems
      .filter((item) => item.study)
      .map((item): [string, string, string] => [`playground/${item.id}`, `${item.title} | Aadhavan M`, item.tagline]),
  ];
  const routes = pages.map(([route]) => route);
  return {
    name: "page-copies",
    apply: "build",
    closeBundle() {
      const html = readFileSync("dist/index.html", "utf8");
      const home = "https://aadhavanm02.github.io/my-portfolio/";
      const attr = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
      const homeTitle = "Aadhavan M - Product Designer";
      const homeDescription = html.match(/property="og:description"\s+content="([^"]*)"/)![1];
      for (const [route, title, description] of pages) {
        mkdirSync(`dist/${route}`, { recursive: true });
        // Each copy names its own address, title, description and preview image, not the home page's.
        const page = html
          .replace(`<link rel="canonical" href="${home}" />`, `<link rel="canonical" href="${home}${route}/" />`)
          .replace(`<meta property="og:url" content="${home}" />`, `<meta property="og:url" content="${home}${route}/" />`)
          .replaceAll(`${home}og/home.jpg`, `${home}og/${route.replace("/", "-")}.jpg`)
          .replaceAll(`content="${homeTitle}"`, `content="${attr(title)}"`)
          .replace(`<title>${homeTitle}</title>`, `<title>${attr(title)}</title>`)
          .replaceAll(`content="${homeDescription}"`, `content="${attr(description)}"`)
          .replace(`content="Aadhavan M portfolio home page"`, `content="The ${attr(title.replace(" | Aadhavan M", ""))} page of Aadhavan M's portfolio"`);
        writeFileSync(`dist/${route}/index.html`, page);
      }
      // A hidden case study's pictures, slides, videos and link preview stay out of the build too.
      for (const slug of hiddenStudies) {
        for (const folder of [`dist/assets/${slug}`, `dist/assets/slides/${slug}`]) rmSync(folder, { recursive: true, force: true });
        for (const file of readdirSync("dist/assets/videos").filter((name) => name.startsWith(`${slug}-`))) rmSync(`dist/assets/videos/${file}`);
        rmSync(`dist/og/work-${slug}.jpg`, { force: true });
      }
      // The two private trackers get a plain copy that search engines are told to skip. They stay out of the sitemap.
      for (const [folder, title] of [["tracker", "Job tracker"], ["linkedin-posts", "LinkedIn posts"]]) {
        mkdirSync(`dist/${folder}`, { recursive: true });
        writeFileSync(
          `dist/${folder}/index.html`,
          html
            .replace(`<link rel="canonical" href="${home}" />`, `<meta name="robots" content="noindex, nofollow" />`)
            .replace(`<title>${homeTitle}</title>`, `<title>${title}</title>`),
        );
      }
      // Concepts sent to one company get the same treatment.
      mkdirSync("dist/ideas/dreamteam/demo", { recursive: true });
      const pitch = html
        .replace(`<link rel="canonical" href="${home}" />`, `<meta name="robots" content="noindex, nofollow" />`)
        .replace(`<meta property="og:url" content="${home}" />`, `<meta property="og:url" content="${home}ideas/dreamteam/" />`)
        .replaceAll(`${home}og/home.jpg`, `${home}og/ideas-dreamteam.jpg`)
        .replaceAll(`content="${homeTitle}"`, `content="Promises for Dreamteam | Aadhavan M"`)
        .replace(`<title>${homeTitle}</title>`, `<title>Promises for Dreamteam | Aadhavan M</title>`)
        .replaceAll(`content="${homeDescription}"`, `content="A Promises tab for the deal page, so nothing agreed on a call gets lost."`)
        .replace(`content="Aadhavan M portfolio home page"`, `content="A concept for Dreamteam by Aadhavan M"`);
      writeFileSync("dist/ideas/dreamteam/index.html", pitch);
      writeFileSync("dist/ideas/dreamteam/demo/index.html", pitch);
      // A list of every page for search engines.
      const urls = ["", ...routes.map((route) => `${route}/`)].map((route) => `  <url><loc>${home}${route}</loc></url>`);
      writeFileSync(
        "dist/sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
      );
    },
  };
}

// The whole site stays out of search results. index.html carries the tag for the main pages; the Playground
// apps are separate files, so the build adds it to any page that is missing it. The build stops if one can't take it.
function hideFromSearch(): Plugin {
  return {
    name: "hide-from-search",
    apply: "build",
    enforce: "post",
    closeBundle: {
      order: "post",
      sequential: true,
      handler() {
        for (const file of readdirSync("dist", { recursive: true, encoding: "utf8" }).filter((name) => name.endsWith(".html"))) {
          const html = readFileSync(`dist/${file}`, "utf8");
          if (/<meta name="robots" content="noindex/.test(html)) continue;
          if (!/<head(\s[^>]*)?>/i.test(html)) throw new Error(`${file} has no <head> for the noindex tag`);
          writeFileSync(`dist/${file}`, html.replace(/<head(\s[^>]*)?>/i, (head) => `${head}<meta name="robots" content="noindex, noarchive, noimageindex" />`));
        }
      },
    },
  };
}

export default defineConfig({
  base: "/my-portfolio/",
  plugins: [react(), tailwindcss(), securityHeaders(), pageCopies(), hideFromSearch()],
  // Ship only minified code: no source maps, comments or console calls.
  build: {
    sourcemap: false,
  },
  esbuild: {
    drop: ["console", "debugger"],
    legalComments: "none",
  },
});
