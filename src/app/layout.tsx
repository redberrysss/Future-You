import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Space_Grotesk } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FUTURE YOU — Meet the versions of you that don't exist yet.",
  description:
    "Explore possible paths, decisions, opportunities and challenges — before you decide what comes next. An AI-powered future scenario exploration platform.",
  keywords: ["future you", "future simulation", "career exploration", "scenario planning", "what if"],
  openGraph: {
    title: "FUTURE YOU",
    description: "Meet the versions of you that don't exist yet.",
    type: "website",
  },
  metadataBase: new URL("https://futureyou.example.com"),
};

export const viewport: Viewport = {
  themeColor: "#04050a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: React.PropsWithChildren) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${spaceGrotesk.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-void text-ink font-sans">
        <div className="antigrain grain-dark min-h-full">{children}</div>
      </body>
    </html>
  );
}