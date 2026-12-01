import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const DESCRIPTION =
  "Fortis Cerebrum One is a proposed next generation data centre at Stapylton, in the Northern Gold Coast. Powering our digital future.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fortiscerebrum.com"),
  title: "Fortis Cerebrum One | Powering our digital future",
  description: DESCRIPTION,
  openGraph: {
    title: "Fortis Cerebrum One | Powering our digital future",
    description: DESCRIPTION,
    url: "/",
    siteName: "Fortis Cerebrum One",
    images: [{ url: "/hero-datacentre.png", alt: "Fortis Cerebrum One data centre render" }],
    locale: "en_AU",
    type: "website",
  },
};

// Runs before the page paints. Keep the key in step with THEME_KEY in components/ThemeToggle.tsx.
const THEME_SCRIPT = `try{if(localStorage.getItem('fco-theme')==='light')document.documentElement.dataset.theme='light'}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: the theme script below and browser extensions such as Dark Reader add
    // attributes to <html> before React loads. This only silences attribute differences on this one tag.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Apply the saved light/dark choice before the first paint, so the wrong theme never flashes */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
