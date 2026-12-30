import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { PORTS } from "./constants";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  weight: "600",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Noah: Bitcoin, simply.",
  description: PORTS[0].text,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
