import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { I18nProvider } from "@/components/I18nProvider";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Splash, SPLASH_SCRIPT } from "@/components/Splash";
import "./globals.css";

// Served from the main site: this app sits behind Vercel's bot challenge, which blocks preview crawlers.
const OG_IMAGE = "https://dardanex.com/og-dardanex.jpg?v=2";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://dardanex-audit.dardanex.com"),
  title: "Dardanex Speed Audit · How fast is your website?",
  description:
    "Free website speed test by Dardanex. Get your Google PageSpeed score for mobile and desktop, Core Web Vitals and the top fixes in seconds.",
  openGraph: {
    title: "Dardanex Speed Audit",
    description: "How fast is your website? Free PageSpeed & Core Web Vitals audit.",
    url: "https://dardanex-audit.dardanex.com",
    siteName: "Dardanex",
    type: "website",
    images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: "Dardanex · Web Design & Cybersecurity" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dardanex Speed Audit",
    description: "How fast is your website? Free PageSpeed & Core Web Vitals audit.",
    images: [OG_IMAGE],
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#050806",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning: the splash script may add a class to <html> before React hydrates.
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SPLASH_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-ink-950 font-sans text-zinc-100 antialiased">
        <Splash />
        <I18nProvider>
          <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1 px-4 sm:px-6">{children}</main>
            <Footer />
          </div>
        </I18nProvider>
      </body>
    </html>
  );
}
