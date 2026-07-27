import type { Metadata } from "next";
import { Roboto, Roboto_Mono } from "next/font/google";
import "./globals.css";
import { AppFrame } from "@/components/shell/AppFrame";
import { ToastProvider } from "@/components/ui/Toast";
import { OnboardingProvider } from "@/components/onboarding/OnboardingProvider";

const roboto = Roboto({
  variable: "--font-roboto",
  weight: ["300", "400", "500", "700"],
  subsets: ["latin"],
  display: "swap",
});

const robotoMono = Roboto_Mono({
  variable: "--font-roboto-mono",
  weight: ["400", "500"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Claralens — QA Intelligence",
  description:
    "AI quality-evaluation platform for voice and text customer interactions.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${roboto.variable} ${robotoMono.variable}`}>
      <head>
        {/* Material Symbols Rounded icon font */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,300..700,0..1,-25..0&display=block"
          rel="stylesheet"
        />
      </head>
      <body>
        <ToastProvider>
          <OnboardingProvider>
            <AppFrame>{children}</AppFrame>
          </OnboardingProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
