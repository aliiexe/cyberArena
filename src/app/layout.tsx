import type { Metadata } from "next";
import "./globals.css";
import { spaceGrotesk, inter, jetbrainsMono } from "@/lib/fonts";
import Providers from "@/components/Providers";
import ClientInit from "@/components/ClientInit";

export const metadata: Metadata = {
  title: "CYBER ARENA — Capture The Flag",
  description: "The ultimate cybersecurity CTF competition platform. Test your hacking skills, solve challenges, and compete on the leaderboard.",
  keywords: ["CTF", "cybersecurity", "capture the flag", "hacking", "infosec", "competition"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="antialiased"
        style={{ fontFamily: 'var(--font-inter), system-ui, sans-serif' }}
      >
        <div className="crt-overlay" />
        <Providers>
          <ClientInit />
          {children}
        </Providers>
      </body>
    </html>
  );
}
