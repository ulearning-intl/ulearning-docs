const path = require("node:path");

const withNextra = require("nextra")({
  theme: "nextra-theme-docs",
  themeConfig: "./theme.config.js",
  staticImage: process.env.STATIC_IMAGE !== "false",
  flexsearch: {
    codeblocks: false,
  },
  defaultShowCopyCode: true,
  transform(source) {
    // Keep Nextra's page export and expose the same compiled body to /doc-content.
    return `${source}\nexport { MDXContent as DocumentBody, __nextraPageOptions as documentOptions };\n`;
  },
});

const pagesDirectory = path.join(__dirname, "pages");

const locales = [
  "en-US",
  "es-ES",
  "pt-PT",
  "fr-FR",
  // "id-ID",
  // "th-TH",
  "ar",
  "zh-CN",
  "zh-TW",
  // "ja",
  // "ko",
  // "ru",
  // "pt-BR",
];

module.exports = withNextra({
  experimental: {
    cpus: 1,
  },
  i18n: {
    locales,
    defaultLocale: "en-US",
    localeDetection: false,
  },
  webpack(config) {
    const markdownRules = config.module.rules.filter((rule) =>
      rule.use?.some?.(({ loader, options }) => loader === "nextra/loader" && !options.isMetaImport)
    );
    const [importRule, pageRule] = markdownRules;
    if (!importRule || !pageRule?.use.at(-1).options.isPageImport) {
      throw new Error("Unable to share compiled Nextra document pages");
    }

    // Both routes must use the same loader chain so Webpack shares the MDX module.
    importRule.exclude = pagesDirectory;
    pageRule.exclude = pagesDirectory;
    config.module.rules.push({ ...pageRule, include: pagesDirectory, exclude: undefined, issuer: undefined });

    return config;
  },
  async redirects() {
    return [
      {
        // Next.js adds the default locale before matching locale:false rules.
        source: "/en-US",
        destination: "/zh-CN/index",
        locale: false,
        permanent: true,
      },
      {
        source: "/uclass/quick-start-for-teachers",
        destination: "/uclass/quick-start/quick-start-for-teachers",
        statusCode: 301,
      },
      {
        source: "/uagent/quick-start-for-teachers",
        destination: "/uagent/quick-start/quick-start-for-teachers",
        statusCode: 301,
      },
      {
        source: "/uagent/quick-start-for-administrators",
        destination: "/uagent/quick-start/quick-start-for-administrators",
        statusCode: 301,
      },
      // Preserve links in the retained homepages without keeping old manuals.
      {
        source: "/ulearning/student/:path*",
        destination: "/ulms/student/account-management/registration-and-login",
        statusCode: 301,
      },
      {
        source: "/ulearning/teacher/:path*",
        destination: "/ulms/teacher/account-management/registration-and-login",
        statusCode: 301,
      },
      ...["ulearning", "utest", "ulcms"].map((product) => ({
        source: `/${product}/:path*`,
        destination: "/ulms/overview",
        statusCode: 301,
      })),
      ...["docs", "blog", "solutions", "practices", "examples", "advanced"].map((section) => ({
        source: `/${section}/:path*`,
        destination: "/index",
        statusCode: 301,
      })),
      {
        source: "/change-log",
        destination: "/index",
        statusCode: 301,
      },
    ];
  },
  reactStrictMode: true,
  experimental: {
    cpus: 1,
    workerThreads: false,
  },
});
