import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";
import Notification from "@/components/Notification";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-montserrat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chain Reaction: Multiplayer Hunt Mode",
  description:
    "A real-time, word-chain battle with deception and survival. Play with friends, accuse rivals, and survive the hunt.",
  openGraph: {
    title: "Chain Reaction: Multiplayer Hunt Mode",
    description:
      "A real-time, word-chain battle with deception and survival. Play with friends, accuse rivals, and survive the hunt.",
    type: "website",
    images: ["/og-cover.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={montserrat.variable}>
      <body className="bg-black text-white font-montserrat min-h-screen">
        <Notification />
        <main className="flex items-center justify-center min-h-screen">
          {children}
        </main>
      </body>
    </html>
  );
}
