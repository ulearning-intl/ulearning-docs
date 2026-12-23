import { lazy, Suspense } from "react";
import { access } from "node:fs/promises";
import path from "node:path";
import DocsLayout from "nextra-theme-docs";
import "nextra-theme-docs/style.css";
import themeConfig from "../../theme.config";
import styles from "../../components/embed-document.module.css";

const documentComponents = new Map();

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
  for (const candidate of [slug, `${slug}/index`]) {
    const documentPath = `${candidate}.${locale}`;
    const filePath = path.join(process.cwd(), "pages", `${documentPath}.mdx`);
    try {
      await access(filePath);
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "ENOTDIR") continue;
      throw error;
    }

    return { props: { documentPath } };
  }

  return { notFound: true };
}

function CompiledDocument({ Body, options }) {
  return (
    <div className={styles.document}>
      <DocsLayout
        themeConfig={themeConfig}
        pageOpts={{
          ...options.pageOpts,
          frontMatter: { ...options.pageOpts.frontMatter, ...frontMatter },
          pageMap: [],
        }}
      >
        <Body />
      </DocsLayout>
    </div>
  );
}

export default function DocumentContent({ documentPath }) {
  if (!documentComponents.has(documentPath)) {
    documentComponents.set(documentPath, lazy(async () => {
      const { DocumentBody, documentOptions } = await import(
        /* webpackInclude: /\.(en-US|fr-FR|ar|zh-CN|zh-TW|es-ES|pt-PT)\.mdx$/ */
        `../${documentPath}.mdx`
      );
      return { default: () => <CompiledDocument Body={DocumentBody} options={documentOptions} /> };
    }));
  }
  const Document = documentComponents.get(documentPath);
  return <Suspense fallback={null}><Document /></Suspense>;
}

DocumentContent.contentOnly = true;
