const assetPathPrefix = "/figma";
const imgSchakelaar = `${assetPathPrefix}/ff5b9.svg?v=2`;
const imgFrame = `${assetPathPrefix}/b3970.svg`;
const imgFrame1 = `${assetPathPrefix}/f1392.svg`;
const imgFrame2 = `${assetPathPrefix}/32bcf.svg?v=2`;
const imgCursor = `${assetPathPrefix}/a3c1f.svg?v=2`;
const imgFrame3 = `${assetPathPrefix}/12ef8.svg`;

export default function BentoArt5() {
  return (
    <div
      className="relative bg-[#15171b] h-[240px]  overflow-clip rounded-[16px] shadow-[0px_12px_30px_0px_#141a331a]  w-[440px]"
      data-name="Illustratie – Bewerken op je eigen site"
    >
      <div className="absolute bg-[#f7f7f7] h-[34px] left-0 top-0 w-[440px]" data-name="Balk" />
      <div className="absolute h-[18px] left-[14px] top-[8px] w-[30px]" data-name="Schakelaar">
        <img
          width="30"
          height="18"
          loading="lazy"
          decoding="async"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgSchakelaar}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[52px] not-italic text-[#15171b] text-[11px] top-[10px] whitespace-nowrap">
        Bewerkmodus
      </p>
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] content-stretch flex items-start left-[349px] overflow-clip px-[10px] py-[5px] rounded-[12px] top-[7px]"
        data-name="Publiceren"
      >
        <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-white whitespace-nowrap">
          Publiceren
        </p>
      </div>
      <div className="absolute bg-[#ebebeb] h-px left-0 top-[34px] w-[440px]" data-name="Lijn" />
      <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[20px] not-italic text-[#5e6166] text-[9px] top-[46px] whitespace-pre">{`Wagens  ›  Nieuwe wagen`}</p>
      <p className="[word-break:break-word] absolute font-manrope font-extrabold leading-[normal] left-[20px] text-white text-[20px] top-[64px] whitespace-nowrap">
        Nieuwe wagen
      </p>
      <div
        className="absolute border-[#9aa6cf] border-[1px] border-dashed h-[34px] left-[14px] rounded-[6px] top-[60px] w-[174px]"
        data-name="Bewerkkader – tekst"
      />
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] content-stretch flex items-start left-[150px] overflow-clip px-[6px] py-[2px] rounded-[6px] top-[52px]"
        data-name="Label – Tekst"
      >
        <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[8px] text-white whitespace-nowrap">
          TEKST
        </p>
      </div>
      <div
        className="absolute bg-[#e0e0e0] h-[6px] left-[20px] rounded-[6px] top-[104px] w-[170px]"
        data-name="Tekst"
      />
      <div
        className="absolute bg-[#e0e0e0] h-[6px] left-[20px] rounded-[6px] top-[116px] w-[150px]"
        data-name="Tekst"
      />
      <div
        className="absolute bg-[#e0e0e0] h-[6px] left-[20px] rounded-[6px] top-[128px] w-[118px]"
        data-name="Tekst"
      />
      <div
        className="absolute h-[34px] left-[20px] overflow-clip rounded-[6px] top-[146px] w-[44px]"
        style={{
          backgroundImage:
            "linear-gradient(149.16deg, rgb(128, 143, 191) 17.824%, rgb(205, 209, 223) 82.176%)",
        }}
        data-name="Foto 1"
      >
        <div className="absolute h-[11px] left-[15px] top-[11px] w-[14px]" data-name="Frame">
          <img
            width="14"
            height="11"
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgFrame}
          />
        </div>
      </div>
      <div
        className="absolute h-[34px] left-[70px] overflow-clip rounded-[6px] top-[146px] w-[44px]"
        style={{
          backgroundImage:
            "linear-gradient(149.16deg, rgb(217, 223, 242) 17.824%, rgb(178, 178, 184) 82.176%)",
        }}
        data-name="Foto 2"
      >
        <div className="absolute h-[11px] left-[15px] top-[11px] w-[14px]" data-name="Frame">
          <img
            width="14"
            height="11"
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgFrame}
          />
        </div>
      </div>
      <div
        className="absolute h-[34px] left-[120px] overflow-clip rounded-[6px] top-[146px] w-[44px]"
        style={{
          backgroundImage:
            "linear-gradient(149.16deg, rgb(89, 89, 97) 17.824%, rgb(232, 234, 238) 82.176%)",
        }}
        data-name="Foto 3"
      >
        <div className="absolute h-[11px] left-[15px] top-[11px] w-[14px]" data-name="Frame">
          <img
            width="14"
            height="11"
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgFrame}
          />
        </div>
      </div>
      <div
        className="absolute h-[140px] left-[228px] overflow-clip rounded-[12px] top-[48px] w-[196px]"
        style={{
          backgroundImage: "linear-gradient(180deg, rgb(43, 45, 51) 0%, rgb(21, 23, 27) 100%)",
        }}
        data-name="Hoofdfoto"
      >
        <div className="absolute h-[32px] left-[78px] top-[30px] w-[40px]" data-name="Frame">
          <img
            width="40"
            height="32"
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgFrame1}
          />
        </div>
        <div
          className="absolute bg-[#15171b17] h-[140px] left-0 top-0 w-[196px]"
          data-name="Hover"
        />
        <div
          className="absolute bg-white content-stretch flex gap-[6px] items-center left-[36.5px] overflow-clip pl-[10px] pr-[12px] py-[7px] rounded-[16px] top-[88px]"
          data-name="Foto vervangen"
        >
          <div className="relative shrink-0 size-[12px]" data-name="Frame">
            <img
              width="12"
              height="12"
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src={imgFrame2}
            />
          </div>
          <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[#15171b] text-[11px] whitespace-nowrap">
            Foto vervangen
          </p>
        </div>
      </div>
      <div
        className="absolute border-2 border-[#9aa6cf] border-solid h-[144px] left-[226px] rounded-[12px] top-[46px] w-[200px]"
        data-name="Selectie – foto"
      />
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] content-stretch flex items-start left-[392px] overflow-clip px-[6px] py-[2px] rounded-[6px] top-[38px]"
        data-name="Label – Foto"
      >
        <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[8px] text-white whitespace-nowrap">
          FOTO
        </p>
      </div>
      <div className="absolute h-[20px] left-[352px] top-[158px] w-[18px]" data-name="Cursor">
        <img
          width="18"
          height="20"
          loading="lazy"
          decoding="async"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgCursor}
        />
      </div>
      <div
        className="absolute bg-[#15171b] content-stretch flex gap-[8px] items-center left-[20px] overflow-clip pl-[10px] pr-[14px] py-[7px] rounded-[24px] top-[200px]"
        data-name="Melding"
      >
        <div className="relative shrink-0 size-[16px]" data-name="Frame">
          <img
            width="16"
            height="16"
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgFrame3}
          />
        </div>
        <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative shrink-0 text-[11px] text-white whitespace-nowrap">
          Wijziging staat live
        </p>
      </div>
    </div>
  );
}
