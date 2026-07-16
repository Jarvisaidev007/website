import type { Metadata } from "next";
import { GameScreen } from "@/components/game/game-screen";

export const metadata: Metadata = {
  title: "PepeRunner — Play",
  description: "Run through Crypto City, Doge Desert and Moon Base. Stack $PEPER — highscores tied to your wallet.",
};

export default function GamePage() {
  return <GameScreen />;
}
