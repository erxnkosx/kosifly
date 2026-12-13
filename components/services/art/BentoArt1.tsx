export default function BentoArt1() {
  return (
    <div
      className="relative h-[328px]  overflow-clip rounded-bl-[24px] rounded-br-[24px]  w-[500px]"
      data-name="Illustratie – Gsm"
    >
      <div
        className="absolute bg-[#15171b] h-[440px] left-[135px] rounded-[34px] shadow-[0px_0px_40px_0px_rgba(42,63,150,0.35)] top-[30px] w-[230px]"
        data-name="Toestel"
      />
      <div
        className="absolute bg-white h-[424px] left-[143px] rounded-[24px] top-[38px] w-[214px]"
        data-name="Scherm"
      />
      <div
        className="absolute bg-[#15171b] h-[18px] left-[215px] rounded-[12px] top-[48px] w-[70px]"
        data-name="Notch"
      />
      <div
        className="absolute bg-[#15171b] h-[8px] left-[163px] rounded-[6px] top-[82px] w-[44px]"
        data-name="Logo"
      />
      <div
        className="absolute bg-[#15171b] h-[12px] left-[163px] rounded-[6px] top-[106px] w-[150px]"
        data-name="Kop 1"
      />
      <div
        className="absolute bg-[#15171b] h-[12px] left-[163px] rounded-[6px] top-[124px] w-[112px]"
        data-name="Kop 2"
      />
      <div
        className="absolute bg-[#d6d6d6] h-[7px] left-[163px] rounded-[6px] top-[148px] w-[160px]"
        data-name="Tekst 1"
      />
      <div
        className="absolute bg-[#d6d6d6] h-[7px] left-[163px] rounded-[6px] top-[160px] w-[130px]"
        data-name="Tekst 2"
      />
      <div
        className="absolute bg-[linear-gradient(180deg,#2b2d33,#15171b)] shadow-[0px_6px_14px_-4px_#15171b38] content-stretch flex items-start left-[163px] overflow-clip px-[14px] py-[8px] rounded-[16px] top-[182px]"
        data-name="Knop"
      >
        <p className="[word-break:break-word] font-inter font-semibold leading-[normal] not-italic relative shrink-0 text-[11px] text-white whitespace-nowrap">
          Vraag een offerte <span aria-hidden="true">→</span>
        </p>
      </div>
      <div
        className="absolute h-[110px] left-[163px] rounded-[12px] top-[228px] w-[174px]"
        style={{
          backgroundImage:
            "linear-gradient(180deg, rgb(43, 45, 51) 0%, rgb(21, 23, 27) 100%)",
        }}
        data-name="Beeld"
      />
    </div>
  );
}
