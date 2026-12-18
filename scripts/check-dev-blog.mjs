// Run after npm run build. No web server or browser dependencies are required.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BLOG_COPY, BLOG_POSTS, blogPath } from "../src/data/dev-blog.mjs";
import { compilePost, validateDevBlog } from "./dev-blog.mjs";

const dist = new URL("../dist/", import.meta.url);
const escape = text => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
function shell(route) {
  return readFileSync(new URL(route.replace(/^\//, "") + "/index.html", dist), "utf8");
}

test("paired inputs exist and article Markdown cannot inject raw HTML", () => {
  validateDevBlog();
  assert.ok(!compilePost("<script>alert(0)</script>").includes("<script>"));
});
for (const lang of ["zh", "en"]) {
  const locale = lang === "en" ? "en" : "zh-CN";
  test(lang + " index exposes every local article before JavaScript", () => {
    const html = shell(blogPath(lang));
    assert.ok(html.includes(`<html lang="${locale}">`));
    assert.ok(html.includes(`<h1>${BLOG_COPY[lang].title}</h1>`));
    for (const post of BLOG_POSTS) {
      assert.ok(html.includes(`href="${blogPath(lang, post.slug)}/"`));
      assert.ok(html.includes(escape(post[lang].title)));
    }
  });
  for (const post of BLOG_POSTS) {
    test(lang + " " + post.slug + " has static title, article and source", () => {
      const html = shell(blogPath(lang, post.slug));
      assert.ok(html.includes(`<html lang="${locale}">`));
      assert.ok(html.includes(`<title>${escape(post[lang].title)} — Lattice</title>`));
      assert.ok(html.includes(`<meta name="description" content="${escape(post[lang].summary)}">`));
      assert.ok(html.includes("<h2>"));
      assert.ok(html.includes(`https://github.com/KasugaLibGroup/KasugaLibNext/pull/${post.pr}`));
    });
  }
}
