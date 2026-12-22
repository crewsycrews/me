import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const appBaseURL = "/";
const yandexMetrikaId = 112425727;
const blogPosts = readdirSync(new URL("./content/", import.meta.url), {
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
  .map((entry) => {
    const content = readFileSync(
      new URL(`./content/${entry.name}`, import.meta.url),
      "utf8",
    );
    const frontmatter = content.match(/^---\s*([\s\S]*?)\s*---/);

    return {
      slug: entry.name.replace(/\.md$/, ""),
      updated: frontmatter?.[1].match(/^updated:\s*(.+)$/m)?.[1]?.trim(),
    };
  });
const blogRoutes = blogPosts.flatMap(({ slug }) => [
  `/blog/${slug}`,
  `/en/blog/${slug}`,
]);

const inlineHomepageStyles = (html: string, clientAssetsDir: string) =>
  html.replace(
    /<link rel="stylesheet" href="\/_nuxt\/([^"]+)" crossorigin>/g,
    (_, fileName: string) =>
      `<style>${readFileSync(join(clientAssetsDir, fileName), "utf8")}</style>`,
  );

export default defineNuxtConfig({
  compatibilityDate: "2026-03-16",
  modules: ["@nuxtjs/tailwindcss", "@nuxt/content"],
  runtimeConfig: {
    seoBlogPosts: blogPosts,
    consultingPreviewPhone: "",
    public: {
      siteUrl: "https://danilrodin.ru",
      yandexMetrikaId,
      consultingApi: "https://cassey.danilrodin.ru",
      blogCommentsApi: "https://cassey.danilrodin.ru",
    },
  },
  app: {
    baseURL: appBaseURL,
    head: {
      htmlAttrs: {
        lang: "ru",
      },
      title: "Данил Родин | Fullstack-разработчик",
      meta: [
        { charset: "utf-8" },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, shrink-to-fit=no",
        },
        { name: "author", content: "Danil Rodin" },
        { name: "theme-color", content: "#0f0f0f" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: `${appBaseURL}favicon.ico` },
        {
          rel: "icon",
          type: "image/svg+xml",
          sizes: "any",
          href: `${appBaseURL}favicon.svg`,
        },
      ],
    },
  },
  css: ["~/assets/css/tailwind.css"],
  content: {
    build: {
      markdown: {
        highlight: {
          langs: ["sql", "php", "dockerfile", "yaml"],
        },
      },
    },
  },
  nitro: {
    handlers: [{
      route: "/api/consulting/phone",
      handler: fileURLToPath(new URL("./server/utils/consulting-preview-phone.ts", import.meta.url)),
      env: "dev",
    }],
    hooks: {
      "prerender:generate": (route, nitro) => {
        if (route.route === "/" && route.contents) {
          const clientAssetsDir = nitro.options.publicAssets.find(
            ({ dir }) => dir.endsWith("/_nuxt"),
          )?.dir;

          // Keep hydration: NameWordmark starts its animations in onMounted.
          if (clientAssetsDir) {
            route.contents = inlineHomepageStyles(route.contents, clientAssetsDir);
          }
        }
      },
    },
    prerender: {
      crawlLinks: false,
      routes: [
        "/",
        "/projects",
        "/about",
        "/privacy",
        "/consent",
        "/consulting",
        "/experience",
        "/blog",
        "/en",
        "/en/projects",
        "/en/about",
        "/en/privacy",
        "/en/consent",
        "/en/consulting",
        "/en/experience",
        "/en/blog",
        "/sitemap.xml",
        "/rss.xml",
        "/en/rss.xml",
        ...blogRoutes,
      ],
    },
  },
});
