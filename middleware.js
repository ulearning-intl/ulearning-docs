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

  const partialLocale = ["zh-TW", "es-ES", "pt-PT"].includes(locale);
  const pagePath = pathname.replace(/\/$/, "");
  const isPartialLocaleHomepage = partialLocale && (pagePath === "" || pagePath === "/index");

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

  const isEnglishURecordGuide =
    locale === "en-US" &&
    /^\/urecord\/(?:overview|quick-start|teacher|student|supervisor|administrator)(?:\/|$)/.test(pathname);

  const isArabicURecordGuide =
    locale === "ar" &&
    /^\/urecord\/(?:overview|quick-start|teacher|student|supervisor|administrator)(?:\/|$)/.test(pathname);

  const isUntranslatedProductPage =
    locale !== "zh-CN" &&
    /^\/(ulms|uclass|uagent|urecord)(\/|$)/.test(pathname) &&
    !isUClassStart &&
    !isEnglishUlmsGuide &&
    !isArabicUlmsGuide &&
    !isEnglishUClassGuide &&
    !isArabicUClassGuide &&
    !isEnglishUAgentGuide &&
    !isArabicUAgentGuide &&
    !isEnglishURecordGuide &&
    !isArabicURecordGuide;

  if (isPartialLocaleHomepage || isUntranslatedProductPage) {

    const url = req.nextUrl.clone();
    url.locale = "zh-CN";

    if (req.headers.has("x-nextjs-data")) {
      const redirectTarget = new URL(url.toString());
      const forwardedHost = req.headers.get("x-forwarded-host")?.split(",")[0].trim();
      const host = forwardedHost || req.headers.get("host") || redirectTarget.host;
      const forwardedProtocol = req.headers.get("x-forwarded-proto")?.split(",")[0].trim();
      const protocol = forwardedProtocol || req.nextUrl.protocol.replace(/:$/, "");
      const publicTarget = new URL(
        `${redirectTarget.pathname}${redirectTarget.search}${redirectTarget.hash}`,
        `${protocol}://${host}`
      );
      return NextResponse.json(
        {},
        {
          headers: {
            // Use the public origin so Next does not prepend the current locale
            // a second time during client-side navigation.
            "x-nextjs-redirect": publicTarget.toString(),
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
