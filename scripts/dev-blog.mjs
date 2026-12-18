import fs from "node:fs";
import MarkdownIt from "markdown-it";
import { BLOG_POSTS } from "../src/data/dev-blog.mjs";

const entries = new URL("../src/content/dev-blog/", import.meta.url);
const markdown = new MarkdownIt({ html: false });

export function compilePost(source) {
  return markdown.render(source);
}

// Called by the dev server and production build. Missing translations shouldn't
// degrade into a published title with an empty article.
export function validateDevBlog() {
  const files = new Set(fs.readdirSync(entries).filter(name => name.endsWith(".blog.md")));
  const slugs = new Set();
  if (!BLOG_POSTS.length) throw new Error("Dev blog has no entries");
  for (const post of BLOG_POSTS) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug) || slugs.has(post.slug)) {
      throw new Error(`Invalid or duplicate dev blog slug: ${post.slug}`);
    }
    slugs.add(post.slug);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.published) || !Number.isInteger(post.pr) || post.pr < 1) {
      throw new Error(`Invalid dev blog metadata: ${post.slug}`);
    }
    for (const lang of ["zh", "en"]) {
      const name = `${post.slug}.${lang}.blog.md`;
      const fields = ["topic", "title", "summary", "guideTitle"];
      if (!files.delete(name) || fields.some(key => !post[lang]?.[key]?.trim())) {
        throw new Error(`Incomplete dev blog entry: ${name}`);
      }
      if (!fs.readFileSync(new URL(name, entries), "utf8").trim()) throw new Error(`Empty article: ${name}`);
      if (!fs.existsSync(new URL(`../public/docs-data/${lang}/guides/${post.guide}.json`, import.meta.url))) {
        throw new Error(`Unknown ${lang} guide: ${post.guide}`);
      }
    }
  }
  if (files.size) throw new Error("Unlisted dev blog entries: " + [...files].join(", "));
}

export function devBlogMarkdown() {
  return {
    name: "lattice-dev-blog-markdown",
    enforce: "pre",
    buildStart: validateDevBlog,
    transform(source, id) {
      if (id.endsWith(".blog.md")) return { code: "export default " + JSON.stringify(compilePost(source)), map: null };
    }
  };
}
