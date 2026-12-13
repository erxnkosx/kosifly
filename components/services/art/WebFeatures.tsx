import { Artwork } from "@/components/ui/Artwork";
import BentoArt0 from "./BentoArt0";
import BentoArt1 from "./BentoArt1";
import BentoArt5 from "./BentoArt5";
import { WebFeatureArt } from "./WebFeatureArt";
const assetPathPrefix = "/figma";
const imgGroup = `${assetPathPrefix}/9be7c.svg`;
const imgGroup1 = `${assetPathPrefix}/b833d.svg`;
const imgGroup2 = `${assetPathPrefix}/c379f.svg`;
const imgGroup3 = `${assetPathPrefix}/03e5a.svg`;
const imgGroup4 = `${assetPathPrefix}/8f1a7.svg`;
const imgGroup5 = `${assetPathPrefix}/79436.svg`;

function IconPencil({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / pencil">
      <div className="absolute inset-[11.99%_12.5%_16.67%_12.5%]" data-name="Group">
        <div className="absolute inset-[-5.84%_-5.56%]">
          <img
            width="20"
            height="20"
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
function IconMail({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / mail">
      <div className="absolute inset-[18.75%_10.42%]" data-name="Group">
        <div className="absolute inset-[-6.67%_-5.26%]">
          <img
            width="21"
            height="17"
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
function IconZap({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / zap">
      <div className="absolute inset-[8.33%_20.83%_8.33%_16.67%]" data-name="Group">
        <div className="absolute inset-[-5%_-6.67%]">
          <img
            width="17"
            height="22"
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup2}
          />
        </div>
      </div>
    </div>
  );
}
function IconLayout({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / layout">
      <div className="absolute inset-[12.5%]" data-name="Group">
        <div className="absolute inset-[-5.56%]">
          <img
            width="20"
            height="20"
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup3}
          />
        </div>
      </div>
    </div>
  );
}
function IconSmartphone({ className }: { className?: string }) {
  return (
    <div
      className={className || "overflow-clip relative size-[24px]"}
      data-name="Icon / smartphone"
    >
      <div className="absolute bottom-[8.33%] left-1/4 right-1/4 top-[8.33%]" data-name="Group">
        <div className="absolute inset-[-5%_-8.33%]">
          <img
            width="14"
            height="22"
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup4}
          />
        </div>
      </div>
    </div>
  );
}
function IconSitemap({ className }: { className?: string }) {
  return (
    <div className={className || "overflow-clip relative size-[24px]"} data-name="Icon / sitemap">
      <div className="absolute inset-[10.42%]" data-name="Group">
        <div className="absolute inset-[-5.26%]">
          <img
            width="21"
            height="21"
            loading="lazy"
            decoding="async"
            alt=""
            className="block max-w-none size-full"
            src={imgGroup5}
          />
        </div>
      </div>
    </div>
  );
}

export default function WebFeatures() {
  return (
    <div className="bento-grid">
      <article className="feature-card feature-card-0 feature-card-zilver">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconSitemap className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[14px] text-[rgb(21_23_27_/_0.62)] tracking-[0.4312px] whitespace-nowrap">
              0 1
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[26px] text-[#15171b] tracking-[-0.2262px] w-full">{`Strategie & structuur`}</h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[19px] text-[rgb(21_23_27_/_0.72)] w-full">{`We starten bij je klant: wat zoekt die, waar twijfelt die en welke pagina’s maken de keuze makkelijk?`}</p>
          </div>
        </div>
        <div className="bento-art">
          <Artwork width={440} height={220}>
            <BentoArt0 />
          </Artwork>
        </div>
      </article>
      <article className="feature-card feature-card-1 ">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconSmartphone className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[#6b6f78] text-[14px] tracking-[0.4312px] whitespace-nowrap">
              0 2
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[#15171b] text-[26px] tracking-[-0.2262px] w-full">
              Mobiel eerst
            </h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[#5e6166] text-[19px] w-full">
              De meeste bezoekers komen via hun gsm. Daar ontwerpen we eerst voor, de desktopversie
              volgt daarna.
            </p>
          </div>
        </div>
        <div className="bento-art">
          <Artwork width={500} height={328}>
            <BentoArt1 />
          </Artwork>
        </div>
      </article>
      <article className="feature-card feature-card-2 ">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconLayout className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[#6b6f78] text-[14px] tracking-[0.4312px] whitespace-nowrap">
              0 3
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[#15171b] text-[26px] tracking-[-0.2262px] w-full">
              Design op maat
            </h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[#5e6166] text-[19px] w-full">
              Geen template, maar een ontwerp dat bij je merk past en elke bezoeker naar één
              duidelijke actie leidt.
            </p>
          </div>
        </div>
        <WebFeatureArt kind="design" />
      </article>
      <article className="feature-card feature-card-3 ">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconZap className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[#6b6f78] text-[14px] tracking-[0.4312px] whitespace-nowrap">
              0 4
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[#15171b] text-[26px] tracking-[-0.2262px] w-full">{`Snel & SEO-ready`}</h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[#5e6166] text-[19px] w-full">
              Gebouwd op een moderne basis met sterke technische SEO, zodat Google je site begrijpt
              en niemand moet wachten.
            </p>
          </div>
        </div>
        <WebFeatureArt kind="seo" />
      </article>
      <article className="feature-card feature-card-4 ">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconMail className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[#6b6f78] text-[14px] tracking-[0.4312px] whitespace-nowrap">
              0 5
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[#15171b] text-[26px] tracking-[-0.2262px] w-full">
              Formulieren die opvolgen
            </h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[#5e6166] text-[19px] w-full">
              Contact- en offerteformulieren die meteen in je mailbox of CRM landen, met een
              automatische bevestiging.
            </p>
          </div>
        </div>
        <WebFeatureArt kind="form" />
      </article>
      <article className="feature-card feature-card-5 feature-card-zilver">
        <div className="feature-copy">
          <div
            className="content-stretch flex items-center justify-between relative shrink-0 w-full"
            data-name="Top"
          >
            <div
              className="content-stretch flex items-center justify-center overflow-clip relative rounded-[16px] shadow-[0px_0px_22px_0px_rgba(59,86,196,0.45)] shrink-0 size-[56px]"
              style={{
                backgroundImage:
                  "linear-gradient(135deg, rgb(59, 86, 196) 14.286%, rgb(42, 63, 150) 85.714%)",
              }}
              data-name="Icoon-tegel"
            >
              <IconPencil className="overflow-clip relative shrink-0 size-[24px]" />
            </div>
            <p className="[word-break:break-word] font-manrope font-normal leading-[21px] relative shrink-0 text-[14px] text-[rgb(21_23_27_/_0.62)] tracking-[0.4312px] whitespace-nowrap">
              0 6
            </p>
          </div>
          <div
            className="[word-break:break-word] content-stretch flex flex-col gap-[10px] items-start overflow-clip relative shrink-0 w-full"
            data-name="Inhoud"
          >
            <h3 className="font-manrope font-extrabold leading-[34px] relative shrink-0 text-[26px] text-[#15171b] tracking-[-0.2262px] w-full">
              Alles zelf in handen
            </h3>
            <p className="font-manrope font-normal leading-[28px] relative shrink-0 text-[19px] text-[rgb(21_23_27_/_0.72)] w-full">
              Klik op een tekst of foto op je eigen site en pas hem meteen aan. Jij beslist wat er
              staat, wij tonen je hoe.
            </p>
          </div>
        </div>
        <div className="bento-art">
          <Artwork width={440} height={240}>
            <BentoArt5 />
          </Artwork>
        </div>
      </article>
    </div>
  );
}
