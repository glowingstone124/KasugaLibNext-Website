export const BLOG_COPY = {
  zh: {
    title: "开发日志",
    description: "Lattice 项目的开发更新。",
    emptyTitle: "暂无文章",
    emptyDescription: "发布后的开发日志会显示在这里。",
    back: "返回开发日志",
    source: "查看原始改动",
    missingTitle: "找不到这篇文章",
    missingDescription: "这个地址没有对应的开发日志。"
  },
  en: {
    title: "Dev blog",
    description: "Development updates from the Lattice project.",
    emptyTitle: "No posts yet",
    emptyDescription: "Published entries will appear here.",
    back: "Back to the dev blog",
    source: "Read the original change",
    missingTitle: "Post not found",
    missingDescription: "There is no dev blog entry at this address."
  }
};

// Published entries only. Keep both language versions under the same slug.
const posts = [];
export const BLOG_POSTS = [...posts].sort((a, b) => b.published.localeCompare(a.published));

export function blogPath(lang, slug = "") {
  return (lang === "en" ? "/en/dev-blog" : "/dev-blog") + (slug ? "/" + slug : "");
}
