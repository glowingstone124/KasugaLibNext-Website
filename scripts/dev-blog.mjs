import fs from "node:fs";
import MarkdownIt from "markdown-it";
import { BLOG_POSTS } from "../src/data/dev-blog.mjs";

const directory = new URL("../src/content/dev-blog/", import.meta.url);
const markdown = new MarkdownIt({ html: false });

export function compilePost(source) {
  return markdown.render(source);
}

export function postSource(lang, slug) {
  return fs.readFileSync(new URL(`${slug}.${lang}.blog.md`, directory), "utf8");
}

// An empty blog is valid. A published entry, however, must have both translations.
export function validateDevBlog() {
  const files = new Set(fs.readdirSync(directory).filter(name => name.endsWith(".blog.md")));
  const slugs = new Set();
  for (const post of BLOG_POSTS) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(post.slug) || slugs.has(post.slug)) {
      throw new Error(`Invalid or duplicate dev blog slug: ${post.slug}`);
    }
    slugs.add(post.slug);
    const day = new Date(post.published);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(post.published) || isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== post.published) {
      throw new Error(`Invalid publication date for: ${post.slug}`);
    }
    if (post.pr != null && (!Number.isInteger(post.pr) || post.pr < 1)) throw new Error(`Invalid core PR for: ${post.slug}`);

    for (const lang of ["zh", "en"]) {
      const name = `${post.slug}.${lang}.blog.md`;
      if (!files.delete(name) || ["title", "summary"].some(key => !post[lang]?.[key]?.trim())) {
        throw new Error(`Incomplete dev blog entry: ${name}`);
      }
      const source = postSource(lang, post.slug);
      if (!source.trim()) throw new Error(`Empty article: ${name}`);
      if (markdown.parse(source, {}).some(token => token.type === "heading_open" && token.tag === "h1")) {
        throw new Error(`The article layout supplies the h1: ${name}`);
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
