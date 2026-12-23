import { NextResponse } from "next/server";
import { withLocales } from "nextra/locales";

const localize = withLocales(() => NextResponse.next());

export function middleware(req, event) {
  const { locale, pathname } = req.nextUrl;

  if (pathname === "/assistant") {
    return NextResponse.rewrite(new URL("/little-bee/index.html", req.url));
  }
  if (pathname.startsWith("/little-bee/")) return NextResponse.next();
  if (pathname === "/doc-content" || pathname.startsWith("/doc-content/")) {
    return NextResponse.next();
  }

  const isUClassStart = /^\/uclass\/start\/?$/.test(pathname);

  const isEnglishUlmsGuide =
    locale === "en-US" &&
    /^\/ulms\/(?:quick-start|student|teacher)(?:\/|$)/.test(pathname);

  const isArabicUlmsGuide =
    locale === "ar" &&
    /^\/ulms\/(?:quick-start|student|teacher)(?:\/|$)/.test(pathname);

  const isEnglishUClassGuide =
    locale === "en-US" &&
    /^\/uclass\/(?:quick-start|teacher)(?:\/|$)/.test(pathname);

  const isArabicUClassGuide =
    locale === "ar" &&
    /^\/uclass\/(?:quick-start|teacher)(?:\/|$)/.test(pathname);

  const isEnglishUAgentGuide =
    locale === "en-US" &&
    /^\/uagent\/(?:quick-start|teacher|administrator)(?:\/|$)/.test(pathname);

  const isArabicUAgentGuide =
    locale === "ar" &&
    /^\/uagent\/(?:quick-start|teacher|administrator)(?:\/|$)/.test(pathname);

  const partialLocale = ["zh-TW", "es-ES", "pt-PT"].includes(locale);
  const pagePath = pathname.replace(/\/$/, "");
  // Nextra also requests the locale-suffixed route during client navigation.
  const matchesPage = (path) => pagePath === path || pagePath === `${path}.${locale}`;
  const isTraditionalChineseTeacherStart =
    locale === "zh-TW" && matchesPage("/uagent/quick-start/quick-start-for-teachers");
  const isTranslatedMoodleGradingGuide =
    (locale === "en-US" || locale === "ar" || partialLocale) &&
    matchesPage("/uagent/moodle-ai-workbench/teacher/smart-grading");

  const isEnglishURecordGuide =
    locale === "en-US" &&
    /^\/urecord\/(?:overview|quick-start|teacher|student|supervisor|administrator)(?:\/|$)/.test(pathname);

  const isArabicURecordGuide =
    locale === "ar" &&
    /^\/urecord\/(?:overview|quick-start|teacher|student|supervisor|administrator)(?:\/|$)/.test(pathname);

  const untranslatedGuide =
    locale !== "zh-CN" &&
    /^\/(ulms|uclass|uagent|urecord)(\/|$)/.test(pathname) &&
    !isUClassStart &&
    !isEnglishUlmsGuide &&
    !isArabicUlmsGuide &&
    !isEnglishUClassGuide &&
    !isArabicUClassGuide &&
    !isEnglishUAgentGuide &&
    !isArabicUAgentGuide &&
    !isTraditionalChineseTeacherStart &&
    !isTranslatedMoodleGradingGuide &&
    !isEnglishURecordGuide &&
    !isArabicURecordGuide;

  // Partially translated locales have no published documentation homepage.
  if (untranslatedGuide || (partialLocale && (pagePath === "" || pagePath === "/index"))) {
    const url = req.nextUrl.clone();
    url.locale = "zh-CN";

    if (req.headers.has("x-nextjs-data")) {
      return NextResponse.json(
        {},
        {
          headers: {
            "x-nextjs-redirect": url.toString(),
          },
        }
      );
    }

    return NextResponse.redirect(url);
  }

  return localize(req, event);
}

// Exclude GIF and WebM assets from locale middleware.
export const config = {
  matcher: ["/((?!.*\\.(?:gif|webm)$).*)"],
};
