/** Hero-badge: kruimelpad "Sectie / Pagina", of "Sectie / Ouder / Pagina" met `parent` (Figma: Badge). */
export function Badge({
  section,
  parent,
  page,
}: {
  section: string;
  parent?: string;
  page: string;
}) {
  return (
    <div className="inline-flex items-center gap-[10px] rounded-full border border-white/16 bg-white/6 py-[8px] pl-[14px] pr-[16px]">
      <span className="size-[8px] rounded-full bg-brand-bright" />
      <span className="font-inter text-[14px] font-medium leading-[normal] text-white/60">
        {section}&nbsp;&nbsp;/&nbsp;&nbsp;
        {parent ? <>{parent}&nbsp;&nbsp;/&nbsp;&nbsp;</> : null}
        <span className="text-white">{page}</span>
      </span>
    </div>
  );
}
