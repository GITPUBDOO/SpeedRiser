import type { Metadata } from "next";
import { Suspense } from "react";
import { Fraunces, Josefin_Sans, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import Header from "@/components/ui/Header";
import Footer from "@/components/ui/Footer";
import { AssistantProvider } from "@/components/ui/Assistant";
import { SpotlightProvider } from "@/components/ui/DriverSpotlight";
import { PremiumProvider } from "@/components/ui/Premium";
import { MotionShell } from "@/components/ui/MotionShell";
import { QuickDock } from "@/components/ui/QuickDock";
import { MobileTabBar } from "@/components/ui/MobileTabBar";
import { AntiCopyShield } from "@/components/ui/AntiCopyShield";

const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], weight: ["400", "500", "600", "700", "800", "900"], style: ["normal", "italic"] });
const josefin = Josefin_Sans({ variable: "--font-josefin", subsets: ["latin"], weight: ["300", "400", "500", "600", "700"] });
const mono = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"], weight: ["400", "500", "700"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space", subsets: ["latin"], weight: ["500", "600", "700"] });

export const metadata: Metadata = {
  title: "SPEEDRISER — Formula 1 Analytics, Beautifully Decoded",
  description: "SPEEDRISER is a premier Formula 1 media & analytics brand: Riser's Analytics, Riser's Desk, The Briefing & Pitstop Shots, live 2026/2027 race calendar, and Data Lab — the grid, beautifully decoded.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${josefin.variable} ${mono.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <div className="speedriser-bg" />
        <div className="speedriser-grid" />
        {/* Stepped center-stage architectural wings (wide monitors) */}
        <div aria-hidden="true" className="stage-wing stage-wing-left">
          <span className="stage-wing-label">SPEEDRISER · TELEMETRY STAGE</span>
        </div>
        <div aria-hidden="true" className="stage-wing stage-wing-right">
          <span className="stage-wing-label">F1 2026–2027 · RISER&apos;S DESK</span>
        </div>
        <Suspense>
          <MotionShell>
            <AssistantProvider>
              <PremiumProvider>
                <SpotlightProvider>
                  <Header />
                  <main className="flex-1 pb-20 sm:pb-0">{children}</main>
                  <Footer />
                  <QuickDock />
                  <MobileTabBar />
                  <AntiCopyShield />
                </SpotlightProvider>
              </PremiumProvider>
            </AssistantProvider>
          </MotionShell>
        </Suspense>
      </body>
    </html>
  );
}
