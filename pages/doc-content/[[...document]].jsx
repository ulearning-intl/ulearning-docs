import { lazy, Suspense } from "react";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { buildDynamicMDX } from "nextra/remote";
import { RemoteContent, SSGContext } from "nextra/ssg";
import DocsLayout from "nextra-theme-docs";
import "nextra-theme-docs/style.css";
import themeConfig from "../../theme.config";
import styles from "../../components/embed-document.module.css";

// The site homepages import their own React components.
const homePages = {
  "en-US": lazy(() => import("../index.en-US.mdx")),
  "fr-FR": lazy(() => import("../index.fr-FR.mdx")),
  ar: lazy(() => import("../index.ar.mdx")),
  "zh-CN": lazy(() => import("../index.zh-CN.mdx")),
};

const frontMatter = {
  layout: "full",
  navbar: false,
  sidebar: false,
  footer: false,
  pagination: false,
  timestamp: false,
};

export function getStaticPaths() {
  return { paths: [], fallback: "blocking" };
}

export async function getStaticProps({ params, locale }) {
  const segments = params.document ?? [];
  if (!segments.every((segment) => /^[\w-]+$/.test(segment))) {
    return { notFound: true };
  }

  const slug = segments.join("/") || "index";
  if (slug === "index" && Object.hasOwn(homePages, locale)) {
    return { props: { homeLocale: locale } };
  }

  for (const candidate of [slug, `${slug}/index`]) {
    const filePath = path.join(process.cwd(), "pages", `${candidate}.${locale}.mdx`);
    let source;
    try {
      source = await readFile(filePath, "utf8");
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") continue;
      throw error;
    }

    const mdx = await buildDynamicMDX(source, { filePath, locale, defaultShowCopyCode: true });
    const { title } = JSON.parse(mdx.__nextra_dynamic_opts);
    return { props: { mdx, title: title ?? null } };
  }

  return { notFound: true };
}

export default function DocumentContent({ homeLocale, mdx, title }) {
  const Home = homePages[homeLocale];

  return (
    <div className={styles.document}>
      <DocsLayout
        themeConfig={themeConfig}
        pageOpts={{ frontMatter, headings: [], pageMap: [], title }}
      >
        {Home ? (
          <Suspense fallback={null}>
            <Home />
          </Suspense>
        ) : (
          <SSGContext.Provider value={mdx}>
            <RemoteContent />
          </SSGContext.Provider>
        )}
      </DocsLayout>
    </div>
  );
}

DocumentContent.contentOnly = true;
