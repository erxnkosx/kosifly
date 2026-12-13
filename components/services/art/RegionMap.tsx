// Lichte kaart in de zilver × blauw-stijl (Figma 67:5361, contactpagina).
const assetPathPrefix = "/figma/contact-kaart";
const imgKaartlagenEchteGeodata = `${assetPathPrefix}/b2490.svg`;
const imgEllipse = `${assetPathPrefix}/6042c.svg`;
const imgEllipse1 = `${assetPathPrefix}/130cd.svg`;
const imgPuls = `${assetPathPrefix}/f2e3e.svg`;
const imgPuls1 = `${assetPathPrefix}/e4c2b.svg`;
const imgPinBureauPuurs = `${assetPathPrefix}/93235.svg`;
const imgFrame = `${assetPathPrefix}/87966.svg`;
const imgSchaalbalk = `${assetPathPrefix}/28869.svg`;

/** Kaart van Klein-Brabant uit Figma: licht (#e8eaee) met inkt-tekst en antraciet wegschilden. */
export function RegionMap({ className = "relative" }: { className?: string }) {
  return (
    <div
      className={`bg-[#e8eaee] h-[595px] overflow-clip rounded-[24px] shadow-[0px_0px_70px_0px_rgba(42,63,150,0.4),0px_30px_60px_0px_rgba(20,26,51,0.13)] w-[700px] ${className}`}
      data-name="Kaart – Klein-Brabant"
    >
      <div
        className="absolute inset-[-15.66%_-9.96%_-13.24%_-9.49%]"
        data-name="Kaartlagen (echte geodata)"
      >
        <div className="absolute inset-[-0.52%_0_-0.52%_-0.36%]">
          <img
            width="674"
            height="622"
            alt=""
            className="block max-w-none size-full"
            src={imgKaartlagenEchteGeodata}
          />
        </div>
      </div>
      <div className="absolute left-[143.5px] size-[8px] top-[85.8px]" data-name="Ellipse">
        <img
          width="6"
          height="6"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[157.5px] not-italic text-[14px] text-[rgba(21,23,27,0.9)] top-[81.8px] whitespace-nowrap">
        Sint-Niklaas
      </p>
      <div className="absolute left-[610.9px] size-[8px] top-[395.1px]" data-name="Ellipse">
        <img
          width="6"
          height="6"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[624.9px] not-italic text-[14px] text-[rgba(21,23,27,0.9)] top-[391.1px] whitespace-nowrap">
        Mechelen
      </p>
      <div className="absolute left-[84.8px] size-[8px] top-[388.7px]" data-name="Ellipse">
        <img
          width="6"
          height="6"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[68.8px] not-italic text-[14px] text-[rgba(21,23,27,0.9)] top-[402.7px] whitespace-nowrap">
        Dendermonde
      </p>
      <div className="absolute left-[241.2px] size-[6px] top-[169.3px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[198.2px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[164.3px] whitespace-nowrap">
        Temse
      </p>
      <div className="absolute left-[284.1px] size-[6px] top-[236.5px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[294px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[220px] whitespace-nowrap">
        Bornem
      </p>
      <div className="absolute left-[235.8px] size-[6px] top-[329.2px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[246.8px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[325.2px] whitespace-nowrap">
        Sint-Amands
      </p>
      <div className="absolute left-[172.3px] size-[6px] top-[378.1px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[183.3px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[364.1px] whitespace-nowrap">
        Baasrode
      </p>
      <div className="absolute left-[225.4px] size-[6px] top-[418.2px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[236.4px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[414.2px] whitespace-nowrap">
        Buggenhout
      </p>
      <div className="absolute left-[134.6px] size-[6px] top-[233.6px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[145.6px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[240.6px] whitespace-nowrap">
        Hamme
      </p>
      <div className="absolute left-[447.6px] size-[6px] top-[320.3px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[458.6px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[316.3px] whitespace-nowrap">
        Willebroek
      </p>
      <div className="absolute left-[457px] size-[6px] top-[257.6px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[468px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[240.6px] whitespace-nowrap">
        Boom
      </p>
      <div className="absolute left-[534.2px] size-[6px] top-[278.1px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[545.2px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[283.1px] whitespace-nowrap">
        Rumst
      </p>
      <div className="absolute left-[366.7px] size-[6px] top-[454.4px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[377.7px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[450.4px] whitespace-nowrap">
        Londerzeel
      </p>
      <div className="absolute left-[447.6px] size-[6px] top-[431.5px]" data-name="Ellipse">
        <img
          width="5"
          height="5"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgEllipse1}
        />
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[458.6px] not-italic text-[12px] text-[rgba(21,23,27,0.72)] top-[432.5px] whitespace-nowrap">
        Kapelle-op-den-Bos
      </p>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[520px] not-italic text-[13px] text-[rgba(21,23,27,0.72)] top-[6px] whitespace-pre">{`Antwerpen  ↑`}</p>
      <div className="absolute flex h-[28.124px] items-center justify-center left-[16px] top-[360.24px] w-[52.521px]">
        <div className="-rotate-18 flex-none">
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative text-[11px] text-[rgba(21,23,27,0.72)] tracking-[1.32px] whitespace-nowrap">
            Schelde
          </p>
        </div>
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[282px] not-italic text-[11px] text-[rgba(21,23,27,0.72)] top-[156px] tracking-[1.32px] whitespace-nowrap">
        Schelde
      </p>
      <div className="absolute flex items-center justify-center left-[414.81px] size-[33.941px] top-[204px]">
        <div className="flex-none rotate-45">
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative text-[11px] text-[rgba(21,23,27,0.72)] tracking-[1.32px] whitespace-nowrap">
            Rupel
          </p>
        </div>
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[66px] not-italic text-[11px] text-[rgba(21,23,27,0.72)] top-[206px] tracking-[1.32px] whitespace-nowrap">
        Durme
      </p>
      <div className="absolute flex h-[30.563px] items-center justify-center left-[575.1px] top-[342px] w-[26.153px]">
        <div className="flex-none rotate-57">
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative text-[11px] text-[rgba(21,23,27,0.72)] tracking-[1.32px] whitespace-nowrap">
            Dijle
          </p>
        </div>
      </div>
      <div className="absolute flex h-[25.914px] items-center justify-center left-[606px] top-[209.46px] w-[32.541px]">
        <div className="-rotate-29 flex-none">
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative text-[11px] text-[rgba(21,23,27,0.72)] tracking-[1.32px] whitespace-nowrap">
            Nete
          </p>
        </div>
      </div>
      <div className="absolute flex h-[66.286px] items-center justify-center left-[452px] top-[482.19px] w-[25.164px]">
        <div className="-rotate-79 flex-none">
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative text-[11px] text-[rgba(21,23,27,0.72)] tracking-[1.32px] whitespace-nowrap">
            Zeekanaal
          </p>
        </div>
      </div>
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] border border-[#15171b] border-solid shadow-[0px_6px_14px_-4px_rgba(21,23,27,0.22)] content-stretch flex items-start left-[397px] overflow-clip px-[6px] py-[3px] rounded-[6px] top-[374px]"
        data-name="Wegschild A12"
      >
        <p className="[word-break:break-word] font-inter font-bold leading-[normal] not-italic relative shrink-0 text-[10px] text-white whitespace-nowrap">
          A12
        </p>
      </div>
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] border border-[#15171b] border-solid shadow-[0px_6px_14px_-4px_rgba(21,23,27,0.22)] content-stretch flex items-start left-[222px] overflow-clip px-[6px] py-[3px] rounded-[6px] top-[114px]"
        data-name="Wegschild E17"
      >
        <p className="[word-break:break-word] font-inter font-bold leading-[normal] not-italic relative shrink-0 text-[10px] text-white whitespace-nowrap">
          E17
        </p>
      </div>
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] border border-[#15171b] border-solid shadow-[0px_6px_14px_-4px_rgba(21,23,27,0.22)] content-stretch flex items-start left-[566px] overflow-clip px-[6px] py-[3px] rounded-[6px] top-[216px]"
        data-name="Wegschild E19"
      >
        <p className="[word-break:break-word] font-inter font-bold leading-[normal] not-italic relative shrink-0 text-[10px] text-white whitespace-nowrap">
          E19
        </p>
      </div>
      <div
        className="absolute bg-[#15171b] border border-[rgba(255,255,255,0.25)] border-solid content-stretch flex items-start left-[376px] overflow-clip px-[6px] py-[3px] rounded-[6px] top-[290px]"
        data-name="Wegschild N16"
      >
        <p className="[word-break:break-word] font-inter font-bold leading-[normal] not-italic relative shrink-0 text-[10px] text-white whitespace-nowrap">
          N16
        </p>
      </div>
      <div className="absolute left-[306.3px] size-[88px] top-[243.5px]" data-name="Puls">
        <img
          width="71"
          height="71"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgPuls}
        />
      </div>
      <div className="absolute left-[324.3px] size-[52px] top-[261.5px]" data-name="Puls">
        <img
          width="42"
          height="42"
          alt=""
          className="absolute block inset-0 max-w-none size-full"
          src={imgPuls1}
        />
      </div>
      <div
        className="absolute h-[46.47px] left-[333.2px] top-[241.3px] w-[34.09px]"
        data-name="Pin – W3BVISION (Puurs)"
      >
        <div className="absolute inset-[-45.24%_-61.66%_-46%_-61.66%]">
          <img
            width="61"
            height="71"
            alt=""
            className="block max-w-none size-full"
            src={imgPinBureauPuurs}
          />
        </div>
      </div>
      <div
        className="[word-break:break-word] absolute backdrop-blur-[8px] bg-[rgba(21,23,27,0.62)] border border-[rgba(255,255,255,0.18)] border-solid content-stretch flex flex-col gap-[2px] items-start leading-[normal] left-[284.8px] not-italic overflow-clip pl-[13px] pr-[14px] py-[9px] rounded-[12px] shadow-[0px_0px_24px_0px_rgba(42,63,150,0.4)] top-[164.5px] whitespace-nowrap"
        data-name="Label – W3BVISION"
      >
        <p className="font-inter font-semibold relative shrink-0 text-[13px] text-white">
          W3BVISION
        </p>
        <p className="font-inter font-normal relative shrink-0 text-[11px] text-[rgba(255,255,255,0.62)]">
          Puurs-Sint-Amands
        </p>
      </div>
      <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[496.3px] not-italic text-[10px] text-[rgba(21,23,27,0.72)] top-[135.5px] tracking-[1px] whitespace-nowrap">
        10 km
      </p>
      <p className="[word-break:break-word] absolute font-orbitron font-medium leading-[normal] left-[24px] text-[11px] text-[rgba(21,23,27,0.72)] top-[12px] tracking-[2.42px] whitespace-pre">{`W3BVISION  ·  HIER ZITTEN WE`}</p>
      <div
        className="absolute bg-[rgba(21,23,27,0.55)] border border-[rgba(255,255,255,0.18)] border-solid left-[646px] overflow-clip rounded-[16px] size-[36px] top-[18px]"
        data-name="Kompas"
      >
        <div className="absolute left-[-1px] size-[36px] top-[-1px]" data-name="Frame">
          <img
            width="6"
            height="18"
            alt=""
            className="absolute block inset-[-8.33%_38.89%_47.22%_38.89%] max-w-none"
            src={imgFrame}
          />
        </div>
      </div>
      <div
        className="absolute bg-[rgba(21,23,27,0.55)] border border-[rgba(255,255,255,0.18)] border-solid content-stretch flex flex-col items-start left-[646px] overflow-clip rounded-[12px] top-[501px]"
        data-name="Zoomknoppen"
      >
        <div
          className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[34px]"
          data-name="Knop +"
        >
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.8)] whitespace-nowrap">
            +
          </p>
        </div>
        <div
          className="content-stretch flex items-center justify-center overflow-clip relative shrink-0 size-[34px]"
          data-name="Knop −"
        >
          <p className="[word-break:break-word] font-inter font-medium leading-[normal] not-italic relative shrink-0 text-[16px] text-[rgba(255,255,255,0.8)] whitespace-nowrap">
            −
          </p>
        </div>
      </div>
      <div className="absolute h-[12px] left-[24px] top-[550px] w-[104px]" data-name="Schaalbalk">
        <div className="absolute inset-[16.67%_1.92%]">
          <div className="absolute inset-[0_-0.75%_-9.37%_-0.75%]">
            <img
              width="81"
              height="7"
              alt=""
              className="block max-w-none size-full"
              src={imgSchaalbalk}
            />
          </div>
        </div>
      </div>
      <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[132px] not-italic text-[10px] text-[rgba(21,23,27,0.72)] top-[548px] whitespace-nowrap">
        5 km
      </p>
      <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[470px] not-italic text-[9px] text-[rgba(21,23,27,0.62)] top-[568px] whitespace-nowrap">
        Kaartdata: Natural Earth, bewerkt
      </p>
    </div>
  );
}
