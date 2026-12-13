import { canvasSizes, srcSet } from "@/lib/responsive";
import type { ComponentType } from "react";
import { Artwork } from "@/components/ui/Artwork";

/**
 * Stap van een case (920 × 580): een scherm uit het Figma-ontwerp in een wit kader op de donkere
 * achtergrond van de casepagina’s. De beelden zijn uitsneden van 1440 × 936 (1560 × 1014 pixels).
 */

const BACKDROP =
  "linear-gradient(163.4014220605622deg, rgb(232, 234, 238) 20.33%, rgb(170, 182, 220) 50%, rgb(232, 234, 238) 79.67%)";

function ScreenScene({ src }: { src: string }) {
  return (
    <Artwork width={920} height={580}>
      <div
        className="relative h-[580px] w-[920px] overflow-clip rounded-[24px] shadow-[0px_20px_50px_0px_rgba(42,63,150,0.3)]"
        style={{ backgroundImage: BACKDROP }}
      >
        <div className="absolute left-[80px] top-[60px] h-[460px] w-[760px]">
          <div className="absolute inset-[-26.09%_-15.79%]">
            <img
              width="1000"
              height="700"
              loading="lazy"
              decoding="async"
              alt=""
              className="block size-full max-w-none"
              src="/figma/projects/7414f.svg?v=2"
            />
          </div>
        </div>
        <div className="absolute left-[70px] top-[37px] h-[507px] w-[780px] overflow-hidden rounded-[16px] border border-white/25 bg-white shadow-[0px_24px_50px_0px_rgba(0,0,0,0.5)]">
          <img
            loading="lazy"
            decoding="async"
            alt=""
            width={1560}
            height={1014}
            className="size-full max-w-none object-cover object-top"
            src={src}
            srcSet={srcSet(src)}
            sizes={canvasSizes(780, 920)}
          />
        </div>
      </div>
    </Artwork>
  );
}

/** Eén stapbeeld per scherm, in de volgorde van de stappen. */
export const screenScenes = (sources: string[]): ComponentType[] =>
  sources.map((src) => {
    const Scene = () => <ScreenScene src={src} />;
    Scene.displayName = "ScreenScene";
    return Scene;
  });
