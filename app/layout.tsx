import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { THEME_SCRIPT } from "@/lib/theme";

const description =
  "Full-stack engineer in Bengaluru. Building Strivo at Eazytag, Cutroom (version control for video edits) and VoiceScope (voice AI observability).";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  metadataBase: new URL("https://shivamchavan.is-a.dev"),
  title: "Shivam Chavan · Full-stack engineer",
  description,
  openGraph: {
    title: "Shivam Chavan · Full-stack engineer",
    description,
    type: "website",
    url: "/",
    siteName: "Shivam Chavan",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Shivam Chavan · Full-stack engineer",
    description,
  },
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9e4da" },
    { media: "(prefers-color-scheme: dark)", color: "#171614" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preload("/fonts/hanken-grotesk.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  return (
    // The head script may set data-theme before React takes over.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
