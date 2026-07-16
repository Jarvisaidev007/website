import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Our own trusted token logos are SVG; allow them through the optimizer.
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
};

export default nextConfig;
