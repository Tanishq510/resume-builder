import type { Metadata } from "next";
import { Geist, Geist_Mono, Schibsted_Grotesk } from "next/font/google";
import Script from "next/script";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { AuthProvider } from "@/components/auth/AuthProvider";
import { CloudImportPrompt } from "@/components/auth/CloudImportPrompt";
import { DialogProvider } from "@/components/ui/DialogProvider";
import { NavigationFeedback } from "@/components/nav/NavigationFeedback";
import "./globals.css";

const GA_MEASUREMENT_ID = "G-ZFEQLB8PK5";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// The app's own type (resume templates set their own fonts and aren't
// affected). A sturdy grotesk that stays readable at small sizes on phones.
const brandSans = Schibsted_Grotesk({
  variable: "--font-brand",
  subsets: ["latin"],
});

const SITE_URL = "https://createfreeresume.com";
const SITE_NAME = "Free Resume Builder";
const TITLE =
  "Free Resume Builder – Create & Download an ATS-Friendly Resume Online";
const DESCRIPTION =
  "Free resume builder to create, customize, and download an ATS-friendly resume online — no sign-up required. Drag-and-drop sections, live preview, multiple templates, and instant PDF export.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "resume builder",
    "free resume builder",
    "best free resume builder",
    "free resume builder and download",
    "free resume builder and download no signup",
    "free resume builder online",
    "free resume builder ai",
    "free resume builder app",
    "free resume builder reddit",
    "best free resume builder websites",
    "indeed resume builder",
    "best resume builder",
    "linkedin resume builder",
    "zety resume builder",
    "how to create resume",
    "create resume free",
    "create resume from linkedin",
    "create resume with ai",
    "ATS resume builder",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon-96x96.png", sizes: "96x96", type: "image/png" },
      { url: "/favicon.svg", type: "image/svg+xml" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Any (Web Browser)",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${brandSans.variable} h-full antialiased`}
      // The inline script below may add data-resume-boot before React
      // hydrates; that attribute is ours, not a real mismatch.
      suppressHydrationWarning
    >
      <head>
        <script
          // Runs while the HTML is parsed, before the first paint: when a
          // saved resume is opened by its link, cover the editor's static
          // sample content right away (see .resume-boot-loader).
          dangerouslySetInnerHTML={{
            __html:
              'try{if(location.pathname==="/builder"&&/[?&]resumeId=/.test(location.search))document.documentElement.setAttribute("data-resume-boot","")}catch(e){}',
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <NavigationFeedback />
        </Suspense>
        <meta name="apple-mobile-web-app-title" content="createfreeresume.com" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
        <AuthProvider>
          <DialogProvider>
            <CloudImportPrompt />
            {children}
            <Footer />
          </DialogProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
