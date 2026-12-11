const assetPathPrefix = "/figma";
const imgGroup = `${assetPathPrefix}/9e120.svg`;
const imgGroup1 = `${assetPathPrefix}/98fd2.svg`;
const imgGroup2 = `${assetPathPrefix}/0bba5.svg`;
const imgGroup3 = `${assetPathPrefix}/dbd5c.svg`;
const imgGroup4 = `${assetPathPrefix}/7038b.svg`;
const imgGroup5 = `${assetPathPrefix}/0bfdc.svg`;
const imgEllipse2 = `${assetPathPrefix}/b1a49.svg`;
const imgGroup6 = `${assetPathPrefix}/1b443.svg`;
const imgGroup7 = `${assetPathPrefix}/3a904.svg`;
const imgEllipse3 = `${assetPathPrefix}/1cf6c.svg`;
const imgLijngrafiek = `${assetPathPrefix}/f1c57.svg`;
const imgVinkje = `${assetPathPrefix}/740c0.svg`;
const imgRing = `${assetPathPrefix}/b98ee.svg`;

function IconFileText({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / file-text">
      <div className="absolute inset-[10.42%_18.75%]" data-name="Group">
        <div className="absolute inset-[-5.26%_-6.67%]">
          <img
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup}
          />
        </div>
      </div>
    </div>
  );
}

export default function Hero2() {
  return (
    <div className="relative h-[760px]   w-[860px]" data-name="Hero-scène – Klantenportaal">
      <div
        className="absolute bg-white h-[480px] left-[60px] overflow-clip rounded-[16px] shadow-[0px_0px_80px_0px_rgba(155,16,39,0.5),0px_30px_60px_0px_rgba(0,0,0,0.55)] top-[60px] w-[760px]"
        data-name="Appvenster"
      >
        <div className="absolute bg-[#121213] h-[480px] left-0 top-0 w-[170px]" data-name="Zijbalk">
          <div
            className="absolute left-[20px] rounded-[6px] size-[22px] top-[22px]"
            style={{
              backgroundImage:
                "linear-gradient(135deg, rgb(164, 33, 53) 14.286%, rgb(155, 16, 39) 85.714%)",
            }}
            data-name="Logo"
          />
          <p className="[word-break:break-word] absolute font-inter font-bold leading-[normal] left-[52px] not-italic text-[14px] text-white top-[24px] whitespace-nowrap">
            Portaal
          </p>
          <div
            className="absolute left-[22px] overflow-clip size-[18px] top-[78px]"
            data-name="Icon / dashboard"
          >
            <div className="absolute inset-[12.5%]" data-name="Group">
              <div className="absolute inset-[-5.56%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup1}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[50px] not-italic text-[13px] text-[rgba(255,255,255,0.55)] top-[79px] whitespace-nowrap">
            Overzicht
          </p>
          <div
            className="absolute bg-[rgba(164,33,53,0.22)] h-[34px] left-[10px] rounded-[8px] top-[111px] w-[150px]"
            data-name="Actief"
          />
          <div
            className="absolute left-[22px] overflow-clip size-[18px] top-[118px]"
            data-name="Icon / file-text"
          >
            <div className="absolute inset-[10.42%_18.75%]" data-name="Group">
              <div className="absolute inset-[-5.26%_-6.67%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup2}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[50px] not-italic text-[13px] text-white top-[119px] whitespace-nowrap">
            Dossiers
          </p>
          <div
            className="absolute left-[22px] overflow-clip size-[18px] top-[158px]"
            data-name="Icon / calendar"
          >
            <div className="absolute inset-[10.42%_12.5%]" data-name="Group">
              <div className="absolute inset-[-5.26%_-5.56%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup3}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[50px] not-italic text-[13px] text-[rgba(255,255,255,0.55)] top-[159px] whitespace-nowrap">
            Planning
          </p>
          <div
            className="absolute left-[22px] overflow-clip size-[18px] top-[198px]"
            data-name="Icon / user-circle"
          >
            <div className="absolute inset-[10.42%]" data-name="Group">
              <div className="absolute inset-[-5.26%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup4}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[50px] not-italic text-[13px] text-[rgba(255,255,255,0.55)] top-[199px] whitespace-nowrap">
            Klanten
          </p>
          <div
            className="absolute left-[22px] overflow-clip size-[18px] top-[238px]"
            data-name="Icon / bar-chart"
          >
            <div className="absolute inset-[12.5%]" data-name="Group">
              <div className="absolute inset-[-5.56%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup5}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[50px] not-italic text-[13px] text-[rgba(255,255,255,0.55)] top-[239px] whitespace-nowrap">
            Rapporten
          </p>
          <div className="absolute left-[20px] size-[28px] top-[430px]" data-name="Ellipse">
            <img
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src={imgEllipse2}
            />
          </div>
          <p className="[word-break:break-word] absolute font-inter font-bold leading-[normal] left-[27px] not-italic text-[10px] text-[rgba(255,255,255,0.9)] top-[438px] whitespace-nowrap">
            PB
          </p>
          <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[56px] not-italic text-[12px] text-[rgba(255,255,255,0.6)] top-[436px] whitespace-nowrap">
            Peeters Bouw
          </p>
        </div>
        <div
          className="absolute bg-[#f4f4f4] h-[32px] left-[194px] rounded-[16px] top-[14px] w-[260px]"
          data-name="Zoekveld"
        >
          <div
            className="absolute left-[12px] overflow-clip size-[16.08px] top-[8px]"
            data-name="Icon / search"
          >
            <div className="absolute inset-[16.67%_14.58%_14.58%_16.67%]" data-name="Group">
              <div className="absolute inset-[-6.06%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup6}
                />
              </div>
            </div>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[36px] not-italic text-[#8a8a8a] text-[12px] top-[8px] whitespace-nowrap">
            Zoek een dossier…
          </p>
        </div>
        <div
          className="absolute left-[690px] overflow-clip size-[18px] top-[18px]"
          data-name="Icon / user-check"
        >
          <div className="absolute inset-[16.67%_8.33%_14.58%_8.33%]" data-name="Group">
            <div className="absolute inset-[-6.06%_-5%]">
              <img
                loading="lazy"
                decoding="async"
                alt=""
                className="block max-w-none size-full"
                src={imgGroup7}
              />
            </div>
          </div>
        </div>
        <div className="absolute left-[720px] size-[28px] top-[16px]" data-name="Ellipse">
          <img
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgEllipse3}
          />
        </div>
        <p className="[word-break:break-word] absolute font-inter font-bold leading-[normal] left-[727px] not-italic text-[10px] text-white top-[24px] whitespace-nowrap">
          JD
        </p>
        <div
          className="absolute bg-[#ebebeb] h-px left-[170px] top-[59px] w-[590px]"
          data-name="Lijn"
        />
        <p className="[word-break:break-word] absolute font-manrope font-extrabold leading-[normal] left-[194px] text-[#1a1416] text-[22px] top-[74px] whitespace-nowrap">
          Dossiers
        </p>
        <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[194px] not-italic text-[#8a8a8a] text-[12px] top-[104px] whitespace-nowrap">
          12 open · 3 wachten op jou
        </p>
        <div
          className="[word-break:break-word] absolute bg-white border border-[#ebebeb] border-solid h-[74px] leading-[normal] left-[194px] rounded-[12px] top-[130px] w-[170px] whitespace-nowrap"
          data-name="KPI – Open dossiers"
        >
          <p className="absolute font-inter font-medium left-[13px] not-italic text-[#8a8a8a] text-[11px] top-[11px]">
            Open dossiers
          </p>
          <p className="absolute font-manrope font-extrabold left-[13px] text-[#1a1416] text-[22px] top-[31px]">
            12
          </p>
        </div>
        <div
          className="[word-break:break-word] absolute bg-white border border-[#ebebeb] border-solid h-[74px] leading-[normal] left-[378px] rounded-[12px] top-[130px] w-[170px] whitespace-nowrap"
          data-name="KPI – Doorlooptijd"
        >
          <p className="absolute font-inter font-medium left-[13px] not-italic text-[#8a8a8a] text-[11px] top-[11px]">
            Doorlooptijd
          </p>
          <p className="absolute font-manrope font-extrabold left-[13px] text-[#1a1416] text-[22px] top-[31px]">
            4,2 dagen
          </p>
        </div>
        <div
          className="[word-break:break-word] absolute bg-white border border-[#ebebeb] border-solid h-[74px] leading-[normal] left-[562px] rounded-[12px] top-[130px] w-[170px] whitespace-nowrap"
          data-name="KPI – Tevredenheid"
        >
          <p className="absolute font-inter font-medium left-[13px] not-italic text-[#8a8a8a] text-[11px] top-[11px]">
            Tevredenheid
          </p>
          <p className="absolute font-manrope font-extrabold left-[13px] text-[#1a1416] text-[22px] top-[31px]">
            96 %
          </p>
        </div>
        <div
          className="absolute bg-white border border-[#ebebeb] border-solid h-[132px] left-[194px] overflow-clip rounded-[12px] top-[216px] w-[538px]"
          data-name="Grafiek"
        >
          <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[13px] not-italic text-[#1a1416] text-[12px] top-[11px] whitespace-nowrap">
            Aanvragen per week
          </p>
          <div
            className="absolute h-[132px] left-[-1px] top-[-1px] w-[538px]"
            data-name="Lijngrafiek"
          >
            <img
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src={imgLijngrafiek}
            />
          </div>
        </div>
        <div
          className="absolute bg-white border border-[#ebebeb] border-solid h-[106px] left-[194px] rounded-[12px] top-[360px] w-[538px]"
          data-name="Tabel"
        >
          <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[13px] not-italic text-[#8a8a8a] text-[10px] top-[11px] whitespace-nowrap">
            KLANT
          </p>
          <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[219px] not-italic text-[#8a8a8a] text-[10px] top-[11px] whitespace-nowrap">
            STATUS
          </p>
          <p className="[word-break:break-word] absolute font-inter font-semibold leading-[normal] left-[399px] not-italic text-[#8a8a8a] text-[10px] top-[11px] whitespace-nowrap">
            LAATSTE UPDATE
          </p>
          <div
            className="absolute bg-[#ebebeb] h-px left-[13px] top-[31px] w-[510px]"
            data-name="Lijn"
          />
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[13px] not-italic text-[#1a1416] text-[12px] top-[39px] whitespace-nowrap">
            Peeters Bouw
          </p>
          <div
            className="absolute bg-[rgba(164,33,53,0.12)] content-stretch flex items-start left-[219px] overflow-clip px-[9px] py-[4px] rounded-[10px] top-[37px]"
            data-name="Status – In behandeling"
          >
            <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[#9b1027] text-[10px] whitespace-nowrap">
              In behandeling
            </p>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[399px] not-italic text-[#8a8a8a] text-[12px] top-[39px] whitespace-nowrap">
            vandaag, 09:14
          </p>
          <div
            className="absolute bg-[#ebebeb] h-px left-[13px] top-[63px] w-[510px]"
            data-name="Lijn"
          />
          <p className="[word-break:break-word] absolute font-inter font-medium leading-[normal] left-[13px] not-italic text-[#1a1416] text-[12px] top-[71px] whitespace-nowrap">{`Janssens & Co`}</p>
          <div
            className="absolute bg-[#f0f0f0] content-stretch flex items-start left-[219px] overflow-clip px-[9px] py-[4px] rounded-[10px] top-[69px]"
            data-name="Status – Afgerond"
          >
            <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[#8a8a8a] text-[10px] whitespace-nowrap">
              Afgerond
            </p>
          </div>
          <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[399px] not-italic text-[#8a8a8a] text-[12px] top-[71px] whitespace-nowrap">
            gisteren
          </p>
        </div>
      </div>
      <div
        className="absolute backdrop-blur-[12px] bg-[rgba(0,0,0,0.6)] border border-[rgba(255,255,255,0.12)] border-solid content-stretch drop-shadow-[0px_0px_20px_rgba(155,16,39,0.55)] flex gap-[18px] h-[84px] items-center left-0 pl-[22px] pr-[24px] py-[18px] rounded-[18px] top-[500px] w-[500px]"
        data-name="Melding – Document ontvangen"
      >
        <div
          className="content-stretch flex items-center justify-center overflow-clip relative rounded-[12px] shrink-0 size-[48px]"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgb(164, 33, 53) 14.286%, rgb(155, 16, 39) 85.714%)",
          }}
          data-name="Icoon-tegel"
        >
          <IconFileText className="overflow-clip relative shrink-0 size-[24px]" />
        </div>
        <div
          className="[word-break:break-word] content-stretch flex flex-[1_0_0] flex-col gap-[4px] items-start leading-[normal] min-w-px not-italic overflow-clip relative"
          data-name="Tekst"
        >
          <p className="font-inter font-semibold relative shrink-0 text-[20px] text-white w-full">
            Document ontvangen
          </p>
          <p className="font-inter font-normal relative shrink-0 text-[15px] text-[rgba(255,255,255,0.62)] w-full">
            Peeters Bouw · Plan_v2.pdf
          </p>
        </div>
        <div
          className="content-stretch flex gap-[10px] items-center overflow-clip relative shrink-0"
          data-name="Status"
        >
          <p className="[word-break:break-word] font-orbitron font-medium leading-[normal] relative shrink-0 text-[11px] text-[rgba(255,255,255,0.6)] tracking-[2.42px] whitespace-nowrap">
            NU
          </p>
          <div className="relative shrink-0 size-[24px]" data-name="Vinkje">
            <img
              loading="lazy"
              decoding="async"
              alt=""
              className="absolute block inset-0 max-w-none size-full"
              src={imgVinkje}
            />
          </div>
        </div>
      </div>
      <div
        className="absolute bg-white content-stretch flex gap-[12px] items-center left-[600px] overflow-clip pl-[14px] pr-[18px] py-[12px] rounded-[14px] shadow-[0px_16px_36px_0px_rgba(0,0,0,0.4)] top-0"
        data-name="Melding – Afspraak bevestigd"
      >
        <div
          className="content-stretch flex items-center justify-center overflow-clip relative rounded-[10px] shrink-0 size-[36px]"
          style={{
            backgroundImage:
              "linear-gradient(135deg, rgb(164, 33, 53) 14.286%, rgb(155, 16, 39) 85.714%)",
          }}
          data-name="Icoon"
        >
          <div className="overflow-clip relative shrink-0 size-[18px]" data-name="Icon / calendar">
            <div className="absolute inset-[10.42%_12.5%]" data-name="Group">
              <div className="absolute inset-[-5.26%_-5.56%]">
                <img
                  loading="lazy"
                  decoding="async"
                  alt=""
                  className="block max-w-none size-full"
                  src={imgGroup3}
                />
              </div>
            </div>
          </div>
        </div>
        <div
          className="[word-break:break-word] content-stretch flex flex-col gap-[2px] items-start leading-[normal] not-italic overflow-clip relative shrink-0 whitespace-nowrap"
          data-name="Tekst"
        >
          <p className="font-inter font-semibold relative shrink-0 text-[#1a1416] text-[13px]">
            Afspraak bevestigd
          </p>
          <p className="font-inter font-normal relative shrink-0 text-[#8a8a8a] text-[12px]">
            Dinsdag · 10:00 · werfbezoek
          </p>
        </div>
      </div>
      <div
        className="absolute backdrop-blur-[12px] bg-[rgba(0,0,0,0.65)] border border-[rgba(255,255,255,0.12)] border-solid drop-shadow-[0px_0px_20px_rgba(155,16,39,0.55)] left-[690px] rounded-[22px] size-[170px] top-[400px]"
        data-name="Voortgang – Afgerond"
      >
        <div className="absolute left-[29px] size-[110px] top-[17px]" data-name="Ring">
          <img
            loading="lazy"
            decoding="async"
            alt=""
            className="absolute block inset-0 max-w-none size-full"
            src={imgRing}
          />
        </div>
        <p className="[word-break:break-word] absolute font-manrope font-extrabold leading-[normal] left-[60.5px] text-[22px] text-white top-[57px] whitespace-nowrap">
          82%
        </p>
        <p className="[word-break:break-word] absolute font-inter font-normal leading-[normal] left-[37px] not-italic text-[11px] text-[rgba(255,255,255,0.6)] top-[135px] whitespace-nowrap">
          dossiers afgerond
        </p>
      </div>
    </div>
  );
}
