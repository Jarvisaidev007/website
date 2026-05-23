import type { Metadata } from "next";
import { Web3Provider } from "@/components/providers/web3-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "PepeRunner | Run. Earn. Dominate. - $PEPER Presale",
  description:
    "The ultimate play-to-earn meme coin. Run through Crypto City, collect Dogecoins, compete on the leaderboard, and earn $PEPER tokens. Join the presale now!",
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
      "The first playable meme coin presale. Run. Earn. Dominate.",
    type: "website",
    images: ["/images/hero-banner.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "PepeRunner | $PEPER Presale Live",
    description:
      "The first playable meme coin presale. Run. Earn. Dominate.",
    images: ["/images/hero-banner.png"],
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
