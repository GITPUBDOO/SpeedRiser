import type { Metadata } from "next";
import { Suspense } from "react";
import { Unbounded, Josefin_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { AssistantProvider } from "@/components/ui/Assistant";
import { SpotlightProvider } from "@/components/ui/DriverSpotlight";
import { PremiumProvider } from "@/components/ui/Premium";

const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"] });
const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500", "700"] });

export const metadata: Metadata = {
  title: "SPEEDRISE — Formula 1 Analytics, Beautifully Decoded",
  description: "SPEEDRISE is a premium Formula 1 analytics platform: 15 deep analytics products, a living 2026 race calendar, a raw-data reasoning engine, newsroom and AI companion — the 2026 season decoded.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${unbounded.variable} ${josefin.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="speedrise-bg" />
        <div className="speedrise-grid" />
        <Suspense>
          <AssistantProvider>
            <PremiumProvider>
              <SpotlightProvider>
                <Header />
                <main className="flex-1">{children}</main>
                <Footer />
              </SpotlightProvider>
            </PremiumProvider>
          </AssistantProvider>
        </Suspense>
      </body>
    </html>
  );
}
