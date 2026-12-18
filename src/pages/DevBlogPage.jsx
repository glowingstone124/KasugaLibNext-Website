import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { BLOG_COPY, BLOG_POSTS, blogPath } from "../data/dev-blog.mjs";
import "../styles/dev-blog.css";

// Local, build-time-compiled articles. The initial blog ships no Markdown.
const bodies = import.meta.glob("../content/dev-blog/*.blog.md", { eager: true, import: "default" });

function BlogIndex({ lang }) {
  const copy = BLOG_COPY[lang];
  return (
    <section className="container blog-page" aria-labelledby="blog-title">
      <header className="page-heading">
        <h1 id="blog-title">{copy.title}</h1>
        <p>{copy.description}</p>
      </header>
      {BLOG_POSTS.length ? (
        <ul className="blog-post-list">
          {BLOG_POSTS.map(post => (
            <li key={post.slug}>
              <time className="blog-date" dateTime={post.published}>{post.published}</time>
              <div>
                <h2><Link to={blogPath(lang, post.slug)}>{post[lang].title}</Link></h2>
                <p>{post[lang].summary}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <section className="blog-empty" aria-labelledby="blog-empty-title">
          <h2 id="blog-empty-title">{copy.emptyTitle}</h2>
          <p>{copy.emptyDescription}</p>
        </section>
      )}
    </section>
  );
}

export function DevBlogPage({ lang }) {
  const copy = BLOG_COPY[lang];
  const slug = (useParams()["*"] || "").replace(/\/$/, "");
  const post = BLOG_POSTS.find(entry => entry.slug === slug);
  const body = post && bodies[`../content/dev-blog/${slug}.${lang}.blog.md`];
  const heading = !slug ? copy.title : body ? post[lang].title : copy.missingTitle;
  useEffect(() => { document.title = heading + " — Lattice"; }, [heading]);

  if (!slug) return <BlogIndex lang={lang} />;
  const back = (
    <Link className="blog-link blog-back" to={blogPath(lang)}>
      <span aria-hidden="true">← </span>{copy.back}
    </Link>
  );
  if (!body) return (
    <section className="container blog-page">
      <header className="page-heading"><h1>{heading}</h1><p>{copy.missingDescription}</p></header>
      {back}
    </section>
  );

  return (
    <article className="container blog-page blog-article" aria-labelledby="article-title">
      {back}
      <header className="blog-article-head">
        <time className="blog-date" dateTime={post.published}>{post.published}</time>
        <h1 id="article-title">{heading}</h1>
        <p>{post[lang].summary}</p>
      </header>
      <div className="docs-prose" dangerouslySetInnerHTML={{ __html: body }} />
      {post.pr != null && (
        <footer className="blog-article-footer">
          <a className="blog-link" href={`https://github.com/KasugaLibGroup/KasugaLibNext/pull/${post.pr}`}>
            {copy.source} #{post.pr}
          </a>
        </footer>
      )}
    </article>
  );
}
