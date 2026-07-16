import { type ReactNode } from "react";

const DESKTOP_VIDEO = "/videos/hero-seedance.mp4?v=loop-cut-plain-1";
const MOBILE_VIDEO = "/videos/hero-seedance-mobile.mp4?v=loop-cut-plain-1";
const DESKTOP_WEBM = "/videos/hero-seedance.webm?v=loop-cut-plain-1";
const MOBILE_WEBM = "/videos/hero-seedance-mobile.webm?v=loop-cut-plain-1";
const POSTER = "/images/generated/hero-video-poster.jpg";

export function HeroVideoSlot({ children }: { children: ReactNode }) {
  return (
    <>
      <video
        className="hero-seedance-video"
        autoPlay
        muted
        loop
        playsInline
        poster={POSTER}
        preload="auto"
        aria-hidden="true"
      >
        <source src={MOBILE_VIDEO} type="video/mp4" media="(max-width: 640px)" />
        <source src={DESKTOP_VIDEO} type="video/mp4" />
        <source src={MOBILE_WEBM} type="video/webm" media="(max-width: 640px)" />
        <source src={DESKTOP_WEBM} type="video/webm" />
      </video>
      <div className="hero-seedance-vignette" aria-hidden="true" />
      <noscript>{children}</noscript>
    </>
  );
}
