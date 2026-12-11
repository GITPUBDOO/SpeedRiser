import type { Metadata } from "next";
import { Orbitron, Rajdhani, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { AssistantProvider } from "@/components/ui/Assistant";
import { SpotlightProvider } from "@/components/ui/DriverSpotlight";

const orbitron = Orbitron({ variable: "--font-orbitron", subsets: ["latin"], weight: ["500", "700", "800", "900"] });
const rajdhani = Rajdhani({ variable: "--font-rajdhani", subsets: ["latin"], weight: ["500", "600", "700"] });
const grotesk = Space_Grotesk({ variable: "--font-grotesk", subsets: ["latin"], weight: ["400", "500", "600"] });
const mono = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["500", "700"] });

export const metadata: Metadata = {
  title: "SPEEDRISE — Formula 1 Analytics, Beautifully Decoded",
  description: "SPEEDRISE is a premium Formula 1 analytics platform: 15 deep analytics products, a living 2026 race calendar, newsroom and AI companion — the 2026 season decoded.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${orbitron.variable} ${rajdhani.variable} ${grotesk.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="speedrise-bg" />
        <div className="speedrise-grid" />
        <AssistantProvider>
          <SpotlightProvider>
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
          </SpotlightProvider>
        </AssistantProvider>
      </body>
    </html>
  );
}
