import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Maya's picks",
  description: "Three properties worth a closer look, for flipping or renting.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body className="bg-canvas font-sans text-ink antialiased">
        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
          <h1 className="mb-5 text-2xl font-semibold tracking-tight">
            Maya&apos;s picks
          </h1>
          {children}
        </main>
      </body>
    </html>
  );
}
