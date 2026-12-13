const assetPathPrefix = "/figma";
const imgGroup1 = `${assetPathPrefix}/1fa32.svg`;

function IconSparkles({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / sparkles">
      <div className="absolute inset-[14.58%_12.5%_16.67%_16.67%]" data-name="Group">
        <div className="absolute inset-[-6.06%_-5.88%]">
          <img
            width="19"
            height="19"
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup1}
          />
        </div>
      </div>
    </div>
  );
}

export default function RelatedIcon1_1() {
  return (
    <div
      className="content-stretch flex items-center justify-center overflow-clip relative rounded-[12px] shadow-[0px_0px_18px_0px_rgba(59,86,196,0.45)] shrink-0 size-[48px]"
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
      }}
      data-name="Icoon-tegel"
    >
      <IconSparkles className="overflow-clip relative shrink-0 size-[24px]" />
    </div>
  );
}
