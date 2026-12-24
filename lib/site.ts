// Canonical origin for metadata, sitemap and robots. NEXT_PUBLIC_SITE_URL
// wins; then the host's own production URL (Netlify sets URL, Vercel its
// production hostname). A production build with none of them still points at
// the real site; only development uses localhost.
const PRODUCTION_URL = "https://jagajith23.netlify.app";
const RAW_SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : process.env.NODE_ENV === "production"
          ? PRODUCTION_URL
          : "http://localhost:3000");

/** The origin only, with no trailing slash, whatever the env var looks like. */
export const SITE_URL = new URL(RAW_SITE_URL.trim()).origin;

/** An absolute URL on this site. Build every one through here. */
export const siteUrl = (path = "/") => new URL(path, SITE_URL).href;

export const SITE_NAME = "Jagajith B";
export const SITE_TITLE = "Jagajith B | Software Engineer";
export const SITE_DESCRIPTION =
    "Jagajith B is a full-stack software engineer working with Python, .NET, React and Azure. He runs and rebuilds auction systems at Xome.";
