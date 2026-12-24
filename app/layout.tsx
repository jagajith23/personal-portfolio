import type { Metadata } from "next";
import {
    Geist,
    Geist_Mono,
    Aoboshi_One,
    WindSong,
    Bricolage_Grotesque,
} from "next/font/google";
import "./globals.css";
import IntroScreen from "@/components/intro-screen";
import MotionProvider from "@/components/motion-provider";
import {
    SITE_DESCRIPTION,
    SITE_NAME,
    SITE_TITLE,
    SITE_URL,
    siteUrl,
} from "@/lib/site";

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: SITE_TITLE,
        template: "%s | Jagajith",
    },
    description: SITE_DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: {
        type: "website",
        url: "/",
        siteName: SITE_NAME,
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
    },
    // The card image comes from app/opengraph-image.tsx and twitter-image.tsx.
    twitter: {
        card: "summary_large_image",
        title: SITE_TITLE,
        description: SITE_DESCRIPTION,
    },
    manifest: "/favicon_io/site.webmanifest",
    icons: {
        icon: [
            {
                url: "/favicon_io/favicon-32x32.png",
                sizes: "32x32",
                type: "image/png",
            },
            {
                url: "/favicon_io/favicon-16x16.png",
                sizes: "16x16",
                type: "image/png",
            },
        ],
        apple: "/favicon_io/apple-touch-icon.png",
    },
};

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

const aoboshiOne = Aoboshi_One({
    weight: "400",
    variable: "--font-aoboshi",
});

const windSong = WindSong({
    weight: "500",
    variable: "--font-wind-song",
});

// Person structured data for search results.
const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Jagajith B",
    jobTitle: "Software Engineer",
    url: siteUrl("/"),
    image: siteUrl("/me-hills.jpg"),
    worksFor: { "@type": "Organization", name: "Xome", url: "https://www.xome.com/" },
    sameAs: [
        "https://github.com/jagajith23/",
        "https://linkedin.com/in/jagajith23/",
        "https://leetcode.com/u/jagajith23/",
    ],
};

const bricolage = Bricolage_Grotesque({
    variable: "--font-bricolage",
    subsets: ["latin"],
    axes: ["opsz"],
});

// Runs while the HTML is still being read, so the first paint already has the
// chosen theme and knows whether to show the intro (once per visit).
// It also clears the data of the removed achievements feature, keeping only
// whether the SIUUU hint was already used.
const BEFORE_PAINT = `try{var d=document.documentElement,A='portfolio:achievements',a=localStorage.getItem(A);if(a!==null){if(a.indexOf('"siu"')>-1)localStorage.setItem('siu-seen','1');localStorage.removeItem(A)}if(localStorage.getItem('design')==='brutal')d.setAttribute('data-design','brutal');if(!sessionStorage.getItem('intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){sessionStorage.setItem('intro','1');d.setAttribute('data-intro','play')}}catch(e){}`;

const NO_SCRIPT_CSS = `[style*="opacity:0"]{opacity:1!important;transform:none!important;filter:none!important}#about p span{color:#f4f4f5!important}`;

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <body
                className={`
          ${geistSans.variable}
          ${geistMono.variable}
          ${aoboshiOne.variable}
          ${windSong.variable}
          ${bricolage.variable}
          antialiased
          bg-black
        `}
            >
                <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
                {/* Without scripts nothing would run the scroll reveals, so
                    show everything they hold in its final state. */}
                <noscript>
                    <style>{NO_SCRIPT_CSS}</style>
                </noscript>
                <IntroScreen />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(personJsonLd),
                    }}
                />
                <MotionProvider>{children}</MotionProvider>
            </body>
        </html>
    );
}
