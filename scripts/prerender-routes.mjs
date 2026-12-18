// Post-build route shell generator so every SPA route serves HTTP 200 on any static server
// with accurate <html lang> and <title>, plus 404.html fallback.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BLOG_COPY, BLOG_POSTS, blogPath } from "../src/data/dev-blog.mjs";
import { compilePost, postSource, validateDevBlog } from "./dev-blog.mjs";
import { SHOWCASE } from "../src/data/showcase.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, "..");
const distDir = path.resolve(websiteRoot, process.argv[2] || "dist");
const navData = JSON.parse(fs.readFileSync(path.join(websiteRoot, "src/generated/nav-data.json"), "utf-8"));
const baseHtml = fs.readFileSync(path.join(distDir, "index.html"), "utf-8");

// Vite fills %BASE_URL% at build time, including for non-root deployments.
const mount = baseHtml.match(/<div id="root" data-base="([^"]*)">/)[1].replace(/\/$/, "");
function publishedPath(lang, slug) { return mount + blogPath(lang, slug) + "/"; }

function escapeAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

let routeCount = 0;
function writeRouteShell(routePath, { lang, title, description, staticBody }) {
  const shell = lang === "en"
    ? baseHtml.replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Build Minecraft 1.21.1 mods with Lattice for NeoForge. Explore the documentation, watch rendering demos and configure Gradle.">')
    : baseHtml;
  let html = shell
    .replace(/<html lang="[^"]*">/, `<html lang="${escapeAttr(lang)}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeAttr(title)}</title>`);
  if (description) {
    html = html.replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${escapeAttr(description)}">`);
  }
  if (staticBody) {
    html = html.replace(/(<div id="root" data-base="[^"]*">)<\/div>/, (_, open) => `${open}<main class="container docs-prose">${staticBody}</main></div>`);
  }
  routeCount++;
  const targetDir = path.join(distDir, routePath.replace(/^\/+/, ""));
  fs.mkdirSync(targetDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, "index.html"), html, "utf-8");
}

writeRouteShell("/en", {
  lang: "en",
  title: "Lattice | Modding library for Minecraft 1.21.1 NeoForge"
});
writeRouteShell("/modules", {
  lang: "zh-CN",
  title: "模块生态 — Lattice"
});
writeRouteShell("/en/modules", {
  lang: "en",
  title: "Modules & Ecosystem — Lattice"
});
writeRouteShell("/showcase", { lang: "zh-CN", title: SHOWCASE.zh.pageTitle });
writeRouteShell("/en/showcase", { lang: "en", title: SHOWCASE.en.pageTitle });
writeRouteShell("/docs", {
  lang: "zh-CN",
  title: "Lattice 文档"
});
writeRouteShell("/en/docs", {
  lang: "en",
  title: "Lattice Documentation"
});

// Blog indexes remain readable before React starts. Article URLs are emitted
// only when the registry contains published posts.
validateDevBlog();
for (const lang of ["zh", "en"]) {
  const copy = BLOG_COPY[lang];
  const locale = lang === "zh" ? "zh-CN" : "en";
  const entries = BLOG_POSTS.map(post => `<li><a href="${escapeAttr(publishedPath(lang, post.slug))}">${escapeAttr(post[lang].title)}</a></li>`).join("");
  const index = entries ? `<ul>${entries}</ul>` : `<h2>${escapeAttr(copy.emptyTitle)}</h2><p>${escapeAttr(copy.emptyDescription)}</p>`;
  writeRouteShell(blogPath(lang), {
    lang: locale, title: copy.title + " — Lattice", description: copy.description,
    staticBody: `<h1>${escapeAttr(copy.title)}</h1><p>${escapeAttr(copy.description)}</p>${index}`
  });
  for (const post of BLOG_POSTS) {
    const { title, summary } = post[lang];
    const back = `<a href="${escapeAttr(publishedPath(lang))}">${escapeAttr(copy.back)}</a>`;
    const origin = post.pr == null ? "" : `<p><a href="https://github.com/KasugaLibGroup/KasugaLibNext/pull/${post.pr}">${escapeAttr(copy.source)} #${post.pr}</a></p>`;
    writeRouteShell(blogPath(lang, post.slug), {
      lang: locale, title: title + " — Lattice", description: summary,
      staticBody: `${back}<article><time datetime="${post.published}">${post.published}</time><h1>${escapeAttr(title)}</h1><p>${escapeAttr(summary)}</p>${compilePost(postSource(lang, post.slug))}${origin}</article>`
    });
  }
}

for (const doc of navData.slugs) {
  if (doc.slug === "reference/README") {
    writeRouteShell("/docs/reference/README", { lang: "zh-CN", title: "Lattice Javadoc" });
    writeRouteShell("/en/docs/reference/README", { lang: "en", title: "Lattice Javadoc" });
    continue;
  }
  writeRouteShell(`/docs/${doc.slug}`, {
    lang: "zh-CN",
    title: doc.slug === "README" ? doc.titleZh : `${doc.titleZh} — Lattice 文档`
  });
  writeRouteShell(`/en/docs/${doc.slug}`, {
    lang: "en",
    title: doc.slug === "README" ? doc.titleEn : `${doc.titleEn} — Lattice Documentation`
  });
}

fs.writeFileSync(path.join(distDir, "404.html"), baseHtml, "utf-8");
console.log(`Prerendered ${routeCount} static SPA route shells + 404.html.`);
