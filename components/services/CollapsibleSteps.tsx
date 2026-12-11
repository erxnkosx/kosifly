"use client";

import { useEffect, useId, useState } from "react";
import type { ProcessStep } from "./ProcessSection";

const PHONE = "(max-width: 760px)";

/**
 * Processtappen die op de gsm inklappen tot hun titel: tik op een stap om de uitleg en wat jij doet te zien.
 * Op tablet en desktop staan alle stappen open, zonder knoppen. De server rendert de open versie; op een gsm
 * klappen de stappen na het laden in (de sectie staat ver onder de vouw, dus er springt niets in beeld).
 */
export function CollapsibleSteps({ steps }: { steps: readonly ProcessStep[] }) {
  const [phone, setPhone] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const id = useId();

  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return (
    <ol className={"process-steps" + (phone ? " is-collapsible" : "")}>
      {steps.map((s) => {
        const isOpen = !phone || open === s.nummer;
        const textId = `${id}-stap-${s.nummer}-tekst`;
        const youId = `${id}-stap-${s.nummer}-jij`;
        return (
          <li key={s.nummer} className={isOpen ? "is-open" : undefined}>
            <span className="step-number">{s.nummer}</span>{" "}
            <div className="step-card">
              <span className="step-duration">{s.duur}</span>{" "}
              {phone ? (
                <h3>
                  <button
                    type="button"
                    className="step-toggle"
                    aria-expanded={isOpen}
                    aria-controls={`${textId} ${youId}`}
                    onClick={() => setOpen(isOpen ? null : s.nummer)}
                  >
                    {s.titel}
                    <span className="step-toggle-icon" aria-hidden="true" />
                  </button>
                </h3>
              ) : (
                <h3>{s.titel}</h3>
              )}{" "}
              <p id={textId} hidden={!isOpen}>
                {s.tekst}
              </p>{" "}
              <div id={youId} className="your-step" hidden={!isOpen}>
                <span>JIJ</span> {s.jij}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
