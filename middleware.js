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

  const gradingOnlyLocale = ["zh-TW", "es-ES", "pt-PT"].includes(locale);
  const gradingPath = "/uagent/moodle-ai-workbench/teacher/smart-grading";
  const pagePath = pathname.replace(/\/$/, "");
  const isTranslatedMoodleGradingGuide =
    (locale === "en-US" || locale === "ar" || gradingOnlyLocale) &&
    (pagePath === gradingPath || pagePath === `${gradingPath}.${locale}`);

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
    !isTranslatedMoodleGradingGuide &&
    !isEnglishURecordGuide &&
    !isArabicURecordGuide;

  // These locales have a grading manual but no published documentation homepage.
  if (untranslatedGuide || (gradingOnlyLocale && (pagePath === "" || pagePath === "/index"))) {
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
