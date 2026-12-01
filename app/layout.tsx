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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: browser extensions such as Dark Reader add attributes to <html> before
    // React loads. This only silences attribute differences on this one tag, not errors elsewhere.
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
