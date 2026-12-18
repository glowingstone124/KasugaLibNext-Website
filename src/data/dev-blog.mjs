// Keep the index small: the Markdown bodies are separate build-time assets.
export const BLOG_COPY = {
  zh: {
    title: "开发日志", intro: "从一处改动出发，看看 Lattice 怎样绘制一帧、求解一组骨骼，以及怎样验证结果。",
    latest: "最新文章", more: "更多文章", read: "阅读文章", back: "返回开发日志", source: "查看原始改动",
    guide: "相关指南", missing: "找不到这篇文章", missingText: "这个地址没有对应的开发日志。"
  },
  en: {
    title: "Dev blog", intro: "Inside Lattice, one change at a time: how a frame is drawn, how a rig is solved, and how the result is checked.",
    latest: "Latest article", more: "More articles", read: "Read article", back: "Back to the dev blog",
    source: "Read the original change", guide: "Related guide", missing: "Article not found",
    missingText: "There is no dev blog entry at this address."
  }
};

export const BLOG_POSTS = [
  {
    slug: "same-frame-ik", published: "2026-12-18", pr: 130, guide: "mc-model-components", figure: "chain",
    zh: { topic: "骨骼动画", title: "让两条 IK 链在同一帧接力", summary: "当一条链的目标跟着另一条链移动，求解顺序就成了模型的一部分。", guideTitle: "模型组件与 IK" },
    en: { topic: "Animation", title: "Two IK chains, one frame", summary: "When the target of one chain moves with another, solve order becomes part of the rig.", guideTitle: "Model components and IK" }
  },
  {
    slug: "static-window-uploads", published: "2026-12-18", pr: 123, guide: "modelling",
    zh: { topic: "模型渲染", title: "静止的车窗，为什么还在上传？", summary: "128 扇不动的车窗揭示了渲染循环里一项可以跳过的工作。", guideTitle: "模型渲染" },
    en: { topic: "Rendering", title: "Why upload a window that hasn’t moved?", summary: "A scene with 128 stationary train windows exposed work the renderer could skip.", guideTitle: "Modelling" }
  }
].sort((a, b) => b.published.localeCompare(a.published));

export function blogPath(lang, slug = "") {
  return (lang === "en" ? "/en/dev-blog" : "/dev-blog") + (slug ? "/" + slug : "");
}
