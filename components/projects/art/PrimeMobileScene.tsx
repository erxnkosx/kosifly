import { Artwork } from "@/components/ui/Artwork";
const imgUitsnede = "/figma/projects/307cd.webp";
const imgGloed1 = "/figma/projects/7414f.svg";
export function PrimeMobileScene() {
  return (
    <Artwork width={920} height={580}>
      <div
        className="relative h-[580px]  overflow-clip rounded-[28px] shadow-[0px_20px_50px_0px_rgba(155,16,39,0.3)]  w-[920px]"
        style={{
          backgroundImage:
            "linear-gradient(154.69399348021966deg, rgb(0, 0, 0) 14.286%, rgb(155, 16, 39) 50%, rgb(0, 0, 0) 85.714%)",
        }}
      >
        <div className="absolute h-[460px] left-[80px] top-[60px] w-[760px]">
          <div className="absolute inset-[-26.09%_-15.79%]">
            <img
              loading="lazy"
              decoding="async"
              alt=""
              className="block max-w-none size-full"
              src={imgGloed1}
            />
          </div>
        </div>
        <div className="absolute h-[520px] left-[344px] shadow-[0px_23.636px_49.242px_0px_rgba(0,0,0,0.5)] top-[30px] w-[232.424px]">
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <img
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute h-[123.48%] left-[-296.61%] max-w-none top-[-15.15%] w-[414.41%]"
              src={imgUitsnede}
            />
          </div>
        </div>
      </div>
    </Artwork>
  );
}
