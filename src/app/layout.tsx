import type { Metadata, Viewport } from "next";
import { ViewTransition } from "react";
import { Archivo, Inter } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { SmoothScroll } from "@/components/SmoothScroll";
import { CursorFollower } from "@/components/CursorFollower";
import { about } from "@/data/siteContent";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

const title = `${about.name} — ${about.role}`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description: about.shortBio,
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    title,
    description: about.shortBio,
    url: SITE_URL,
    siteName: about.name,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: about.shortBio,
  },
  alternates: {
    canonical: "/",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  // Tells the browser the site is dark, so scrollbars and form controls match.
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${inter.variable} h-full antialiased`}
    >
      <head>
        {/* Marks that JavaScript runs, so scroll-reveal content can start hidden
            without a flash; without JavaScript everything simply shows. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('js');try{if(sessionStorage.getItem('intro-seen'))document.documentElement.classList.add('intro-seen')}catch(e){}",
          }}
        />
        {/* Opens the connections to Vimeo early, so thumbnails and the player
            start loading sooner. */}
        <link rel="preconnect" href="https://i.vimeocdn.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://player.vimeo.com" />
      </head>
      <body className="min-h-full flex flex-col text-foreground">
        {/* Keyboard and screen-reader users can jump past the menu. */}
        <a
          href="#content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-foreground focus:px-4 focus:py-3 focus:text-xs focus:font-medium focus:uppercase focus:tracking-[0.16em] focus:text-background"
        >
          Skip to content
        </a>
        {/* Slow drifting light and fine moving film grain behind and over
            the whole site, so the dark surfaces never sit completely still. */}
        <div className="ambient" aria-hidden="true">
          <span className="ambient-glow ambient-glow-a" />
          <span className="ambient-glow ambient-glow-b" />
        </div>
        <div className="film-grain" aria-hidden="true" />
        <SmoothScroll />
        <CursorFollower />
        <SiteHeader />
        <main id="content" className="flex-1">
          {/* Route changes crossfade; the header and footer stay put. */}
          <ViewTransition default="page-fade">{children}</ViewTransition>
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
