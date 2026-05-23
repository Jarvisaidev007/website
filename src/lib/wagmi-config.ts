import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { mainnet, bsc } from "wagmi/chains";
import { http } from "wagmi";

export const config = getDefaultConfig({
  appName: "PepeRunner Presale",
  projectId: "YOUR_WALLETCONNECT_PROJECT_ID",
  chains: [mainnet, bsc],
  transports: {
    [mainnet.id]: http("https://eth.llamarpc.com"),
    [bsc.id]: http("https://bsc-dataseed.binance.org"),
  },
  ssr: true,
});
