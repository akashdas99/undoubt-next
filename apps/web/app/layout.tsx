import "@workspace/ui/globals.css";
import type { Metadata } from "next";
import { JetBrains_Mono, Montserrat, Righteous } from "next/font/google";
import { cn } from "@workspace/ui/lib/utils";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "Undoubt",
  description: "Undoubt a QnA forum",
  robots: "index,follow",
};

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-sans-family",
});

const righteous = Righteous({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display-family",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono-family",
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(
        montserrat.variable,
        righteous.variable,
        jetbrainsMono.variable,
        "[scrollbar-gutter:stable]"
      )}
      suppressHydrationWarning
    >
      <body>
        <Providers>
          <div className="flex min-h-svh flex-col items-center font-sans">
            {children}
          </div>
        </Providers>
      </body>
    </html>
  );
}
