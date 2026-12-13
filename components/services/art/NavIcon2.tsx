const assetPathPrefix = "/figma";
const imgGroup2 = `${assetPathPrefix}/4871b.svg`;

export default function NavIcon2() {
  return (
    <div
      className="content-stretch flex items-center justify-center overflow-clip relative rounded-[12px] shrink-0 size-[40px]"
      style={{
        backgroundImage:
          "linear-gradient(135deg, rgb(31, 46, 110) 14.286%, rgb(42, 63, 150) 85.714%)",
      }}
      data-name="Icoon"
    >
      <div className="overflow-clip relative shrink-0 size-[19.2px]" data-name="Icon / dashboard">
        <div className="absolute inset-[12.5%]" data-name="Group">
          <div className="absolute inset-[-5.56%]">
            <img
              width="16"
              height="16"
              loading="lazy"
              decoding="async"
              alt=""
              className="block max-w-none size-full"
              src={imgGroup2}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
