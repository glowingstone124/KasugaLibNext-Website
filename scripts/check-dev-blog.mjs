import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BLOG_COPY, BLOG_POSTS, blogPath } from "../src/data/dev-blog.mjs";
import { compilePost, postSource, validateDevBlog } from "./dev-blog.mjs";

const dist = new URL("../dist/", import.meta.url);
function shell(route) {
  return readFileSync(new URL(route.slice(1) + "/index.html", dist), "utf8");
}

test("content registry and HTML escaping", () => {
  validateDevBlog();
  assert.ok(compilePost("<script></script>").includes("&lt;script&gt;"));
});

for (const lang of ["zh", "en"]) {
  test(lang + " blog landing page is readable before JavaScript", () => {
    const copy = BLOG_COPY[lang];
    const html = shell(blogPath(lang));
    assert.ok(html.includes(`<html lang="${lang === "zh" ? "zh-CN" : "en"}">`));
    assert.ok(html.includes(`<h1>${copy.title}</h1>`));
    if (BLOG_POSTS.length === 0) {
      assert.ok(html.includes(`<h2>${copy.emptyTitle}</h2>`));
      assert.ok(!html.includes("<article"));
    } else {
      for (const post of BLOG_POSTS) assert.ok(html.includes(`href="${blogPath(lang, post.slug)}/"`));
    }
  });
  for (const post of BLOG_POSTS) {
    test(lang + " " + post.slug + " contains the compiled Markdown", () => {
      const html = shell(blogPath(lang, post.slug));
      assert.ok(html.includes(compilePost(postSource(lang, post.slug))));
      assert.ok(html.includes(`href="${blogPath(lang)}/"`));
    });
  }
}
