import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { BLOG_COPY, BLOG_POSTS, blogPath } from "../data/dev-blog.mjs";
import "../styles/dev-blog.css";

// These local files are compiled to HTML by Vite, never parsed in the browser.
// App lazy-loads this page so the articles aren't part of the homepage bundle.
const bodies = import.meta.glob("../content/dev-blog/*.blog.md", { eager: true, import: "default" });

function Meta({ post, lang }) {
  return (
    <p className="blog-meta">
      <time dateTime={post.published}>{post.published}</time>
      <span aria-hidden="true">/</span><span>{post[lang].topic}</span>
    </p>
  );
}

// Schematic only: A's committed pose places the goal followed by B.
function ChainFigure({ lang }) {
  const zh = lang === "zh";
  return (
    <figure className="blog-figure">
      <svg viewBox="0 0 410 164" aria-hidden="true" focusable="false">
        <g fill="none" stroke="currentColor">
          <path d="M36 130 129 77 211 101" strokeWidth="5" strokeLinejoin="round" />
          <path d="M365 43 293 68 228 96" strokeWidth="3" strokeDasharray="6 5" />
          <g fill="var(--bg-ink)" strokeWidth="2">
            <circle cx="36" cy="130" r="6" /><circle cx="129" cy="77" r="7" />
            <circle cx="365" cy="43" r="6" /><circle cx="293" cy="68" r="6" />
          </g>
          <g stroke="#96b9ff">
            <circle cx="211" cy="101" r="13" />
            <path d="M188 101h12m22 0h12m-23-23v11m0 24v11" />
          </g>
        </g>
        <g fill="currentColor" fontFamily="var(--font-mono)" fontSize="15">
          <text x="75" y="83">A</text><text x="315" y="42">B</text>
        </g>
      </svg>
      <figcaption>{zh ? "A 更新目标，B 在同一轮求解中读取它。" : "A moves the target; B reads it in the same pass."}</figcaption>
    </figure>
  );
}

function BlogIndex({ lang }) {
  const copy = BLOG_COPY[lang];
  const [latest, ...archive] = BLOG_POSTS;
  return (
    <section className="container blog-page" aria-labelledby="blog-title">
      <header className="page-heading">
        <h1 id="blog-title">{copy.title}</h1>
        <p>{copy.intro}</p>
      </header>
      <article className="blog-lead" aria-labelledby="lead-title">
        <div className="blog-lead-copy">
          <p className="blog-kicker">{copy.latest}</p>
          <Meta post={latest} lang={lang} />
          <h2 id="lead-title">{latest[lang].title}</h2>
          <p className="blog-summary">{latest[lang].summary}</p>
          <Link className="blog-text-link" to={blogPath(lang, latest.slug)} aria-label={copy.read + ": " + latest[lang].title}>{copy.read}<span aria-hidden="true"> →</span></Link>
        </div>
        {latest.figure === "chain" && <ChainFigure lang={lang} />}
      </article>
      {archive.length > 0 && (
        <section className="blog-archive" aria-labelledby="archive-title">
          <h2 id="archive-title">{copy.more}</h2>
          <ul>{archive.map(post => (
            <li key={post.slug}>
              <Meta post={post} lang={lang} />
              <div>
                <h3><Link to={blogPath(lang, post.slug)}>{post[lang].title}</Link></h3>
                <p className="blog-summary">{post[lang].summary}</p>
              </div>
            </li>
          ))}</ul>
        </section>
      )}
    </section>
  );
}

export function DevBlogPage({ lang }) {
  const copy = BLOG_COPY[lang];
  const tail = (useParams()["*"] || "").replace(/\/$/, "");
  const post = BLOG_POSTS.find(entry => entry.slug === tail);
  const prose = post && bodies[`../content/dev-blog/${post.slug}.${lang}.blog.md`];
  const heading = !tail ? copy.title : post ? post[lang].title : copy.missing;
  useEffect(() => { document.title = heading + " — Lattice"; }, [heading]);

  if (!tail) return <BlogIndex lang={lang} />;
  if (!post) return (
    <section className="container blog-page">
      <header className="page-heading"><h1>{copy.missing}</h1><p>{copy.missingText}</p></header>
      <Link className="blog-text-link" to={blogPath(lang)}>{copy.back}</Link>
    </section>
  );

  return (
    <article className="container blog-page blog-article" aria-labelledby="article-title">
      <Link className="blog-text-link blog-back" to={blogPath(lang)}><span aria-hidden="true">← </span>{copy.back}</Link>
      <header className="blog-article-head">
        <Meta post={post} lang={lang} />
        <h1 id="article-title">{post[lang].title}</h1>
        <p className="blog-summary">{post[lang].summary}</p>
      </header>
      {post.figure === "chain" && <ChainFigure lang={lang} />}
      <div className="docs-prose" dangerouslySetInnerHTML={{ __html: prose }} />
      <footer className="blog-related">
        <a href={`https://github.com/KasugaLibGroup/KasugaLibNext/pull/${post.pr}`}>
          {copy.source} <span className="blog-pr">#{post.pr}</span>
        </a>
        <Link to={`${lang === "en" ? "/en" : ""}/docs/guides/${post.guide}`}>
          {copy.guide}: {post[lang].guideTitle}
        </Link>
      </footer>
    </article>
  );
}
