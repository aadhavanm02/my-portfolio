import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { caseStudies } from "./src/caseStudies";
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
  const routes = [
    "skills",
    "playground",
    "about",
    ...caseStudies.map((study) => `work/${study.slug}`),
    ...playgroundItems.filter((item) => item.study).map((item) => `playground/${item.id}`),
  ];
  return {
    name: "page-copies",
    apply: "build",
    closeBundle() {
      const html = readFileSync("dist/index.html", "utf8");
      const home = "https://aadhavanm02.github.io/my-portfolio/";
      for (const route of routes) {
        mkdirSync(`dist/${route}`, { recursive: true });
        // Each copy names its own address as the page's address, not the home page.
        const page = html
          .replace(`<link rel="canonical" href="${home}" />`, `<link rel="canonical" href="${home}${route}/" />`)
          .replace(`<meta property="og:url" content="${home}" />`, `<meta property="og:url" content="${home}${route}/" />`);
        writeFileSync(`dist/${route}/index.html`, page);
      }
      // A list of every page for search engines.
      const urls = ["", ...routes.map((route) => `${route}/`)].map((route) => `  <url><loc>${home}${route}</loc></url>`);
      writeFileSync(
        "dist/sitemap.xml",
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`,
      );
    },
  };
}

export default defineConfig({
  base: "/my-portfolio/",
  plugins: [react(), tailwindcss(), securityHeaders(), pageCopies()],
  // Ship only minified code: no source maps, comments or console calls.
  build: {
    sourcemap: false,
  },
  esbuild: {
    drop: ["console", "debugger"],
    legalComments: "none",
  },
});
