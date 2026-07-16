import type { Metadata } from "next";
import { Web3Provider } from "@/components/providers/web3-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://peperunner.com"),
  title: "PepeRunner | Playable $PEPER Presale",
  description:
    "A gameplay-first crypto presale. Run through neon worlds, collect $PEPER, climb the leaderboard, and join the playable meme coin presale.",
  keywords: [
    "PepeRunner",
    "PEPER",
    "presale",
    "meme coin",
    "play to earn",
    "crypto game",
    "pepe",
    "endless runner",
  ],
  openGraph: {
    title: "PepeRunner | $PEPER Presale Live",
    description:
      "The playable meme coin presale with real gameplay previews.",
    type: "website",
    images: ["/images/generated/hero-live-gameplay.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PepeRunner | $PEPER Presale Live",
    description:
      "The playable meme coin presale with real gameplay previews.",
    images: ["/images/generated/hero-live-gameplay.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <Web3Provider>{children}</Web3Provider>
      </body>
    </html>
  );
}
