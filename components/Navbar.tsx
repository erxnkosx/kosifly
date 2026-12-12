"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { EASE } from "@/components/motion/presets";
import { services } from "@/lib/services";
import NavIcon0 from "./services/art/NavIcon0";
import NavIcon1 from "./services/art/NavIcon1";
import NavIcon2 from "./services/art/NavIcon2";
import NavIcon3 from "./services/art/NavIcon3";
import NavIcon4 from "./services/art/NavIcon4";
import { BtnArrow } from "@/components/ui/BtnArrow";
const icons = [NavIcon0, NavIcon1, NavIcon2, NavIcon3, NavIcon4];

/**
 * Glasnavigatie over de volle breedte. Verdwijnt bij naar beneden scrollen en komt terug bij naar boven
 * scrollen. Onder 1100px klapt het menu open onder de balk, met scroll lock, focus trap en een donkere laag.
 */
export function Navbar({
  active,
  tone = "dark",
  ctaLabel = "Gratis audit",
}: {
  active: string;
  tone?: "dark" | "light";
  /** Tekst van de auditknop; de homepage noemt geen "gratis". */
  ctaLabel?: string;
}) {
  const [open, setOpen] = useState(false),
    [mobile, setMobile] = useState(false);
  const ref = useRef<HTMLElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    mobileTrigger = useRef<HTMLButtonElement>(null),
    pathname = usePathname();
  const [scrolled, setScrolled] = useState(false),
    [hidden, setHidden] = useState(false);
  // Schaduw zodra er gescrold is; verbergen bij naar beneden scrollen (vanaf 2 balkhoogtes), tonen bij omhoog.
  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      if (y < (ref.current?.offsetHeight ?? 76) * 2) setHidden(false);
      else if (y > last + 6) setHidden(true);
      else if (y < last - 6) setHidden(false);
      last = y;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  // Open menu: de pagina erachter scrolt niet mee.
  useEffect(() => {
    document.documentElement.classList.toggle("nav-lock", mobile);
    return () => document.documentElement.classList.remove("nav-lock");
  }, [mobile]);
  useEffect(() => {
    const update = () => {
      document.documentElement.style.setProperty(
        "--nav-offset",
        `${ref.current?.offsetHeight ?? 0}px`,
      );
    };
    update();
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("resize", update);
      document.documentElement.style.removeProperty("--nav-offset");
    };
  }, []);
  useEffect(() => {
    setOpen(false);
    setMobile(false);
  }, [pathname]);
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) {
        setOpen(false);
        setMobile(false);
      }
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, []);
  useEffect(() => {
    if (!window.matchMedia) return;
    const query = window.matchMedia("(max-width: 1099px)");
    const reset = () => {
      setMobile(false);
      setOpen(false);
    };
    query.addEventListener("change", reset);
    return () => query.removeEventListener("change", reset);
  }, []);
  return (
    <header
      ref={ref}
      className={[
        "site-header",
        `site-header-${tone}`,
        scrolled && "is-scrolled",
        hidden && !mobile && !open && "is-hidden",
        mobile && "is-menu-open",
      ]
        .filter(Boolean)
        .join(" ")}
      onKeyDown={(e) => {
        // Focus trap: met Tab blijf je in de balk en het open menu.
        if (e.key === "Tab" && mobile) {
          const items = [
            ...(ref.current?.querySelectorAll<HTMLElement>(
              ".site-logo, .mobile-toggle, .nav-links a, .nav-links button",
            ) ?? []),
          ].filter((el) => el.offsetParent !== null);
          const first = items[0],
            last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
        if (e.key === "Escape") {
          setOpen(false);
          setMobile(false);
          if (mobile) mobileTrigger.current?.focus();
          else trigger.current?.focus();
        }
      }}
    >
      <div className="nav-inner">
        <Link className="site-logo" href="/" aria-label="W3BVISION — home">
          {/*
            Woordmerk zonder tagline (brandbook: navigatiebalk). Op de donkere balk volledig wit; op een lichte
            balk het zwarte woordmerk, want wit valt daar weg.
          */}
          <img
            src={
              tone === "light"
                ? "/brand/w3bvision-woordmerk-zwart.svg"
                : "/brand/w3bvision-woordmerk-wit.svg"
            }
            alt="W3BVISION"
            width={214}
            height={30}
          />
        </Link>
        <button
          ref={mobileTrigger}
          type="button"
          className="mobile-toggle"
          aria-expanded={mobile}
          aria-controls="main-navigation"
          onClick={() => {
            setMobile(!mobile);
            setOpen(false);
          }}
        >
          <span>{mobile ? "Sluiten" : "Menu"}</span>
          <span className="mobile-toggle-icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
        <nav
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) {
              setMobile(false);
              setOpen(false);
            }
          }}
          id="main-navigation"
          aria-label="Hoofdnavigatie"
          className={mobile ? "nav-links mobile-open" : "nav-links"}
        >
          <Link href="/" aria-current={active === "Home" ? "page" : undefined}>
            Home
          </Link>
          <div
            className="services-menu"
            onMouseEnter={() => {
              if (window.matchMedia("(min-width: 1100px) and (hover:hover)").matches) setOpen(true);
            }}
            onMouseLeave={() => {
              if (window.matchMedia("(min-width: 1100px) and (hover:hover)").matches)
                setOpen(false);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
            }}
          >
            <button
              ref={trigger}
              onClick={() => setOpen(!open)}
              aria-expanded={open}
              aria-controls="services-dropdown"
              className={active === "Services" ? "nav-active" : ""}
            >
              Diensten <span className="services-chevron" aria-hidden="true" />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  className="services-dropdown"
                  id="services-dropdown"
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.14 } }}
                  transition={{ duration: 0.24, ease: EASE }}
                  style={{ transformOrigin: "50% 0" }}
                >
                  <div className="service-menu-items">
                    {services.map((s, i) => {
                      const Icon = icons[i];
                      return (
                        <Link
                          key={s.slug}
                          href={"/diensten/" + s.slug}
                          aria-current={pathname === "/diensten/" + s.slug ? "page" : undefined}
                        >
                          <Icon />
                          <span>
                            <strong>{s.label}</strong>
                            <small>{s.description}</small>
                          </span>
                          <span className="menu-arrow">→</span>
                        </Link>
                      );
                    })}
                  </div>
                  <aside>
                    <span className="tiny-label">TWIJFEL JE NOG?</span>
                    <h2>Niet zeker wat je nodig hebt?</h2>
                    <p>In een gesprek van 30 minuten zoeken we samen wat het meeste oplevert.</p>
                    <Link href="/contact" className="button white">
                      Plan een gesprek <BtnArrow />
                    </Link>
                  </aside>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <Link href="/projecten" aria-current={active === "Projects" ? "page" : undefined}>
            Cases
          </Link>
          <Link href="/prijzen" aria-current={active === "Pricing" ? "page" : undefined}>
            Prijzen
          </Link>
          <Link href="/over-ons" aria-current={active === "About" ? "page" : undefined}>
            Over ons
          </Link>
          <Link href="/contact" aria-current={active === "Contact" ? "page" : undefined}>
            Contact
          </Link>
          {/* Enkel zichtbaar in het opengeklapte mobiele menu. */}
          <Link href="/website-audit" className="button primary nav-menu-cta">
            {ctaLabel === "Gratis audit"
              ? "Vraag je gratis audit aan"
              : "Vraag je website-audit aan"}{" "}
            <BtnArrow />
          </Link>
        </nav>
        <Link className="button nav-cta" href="/website-audit">
          {ctaLabel} <BtnArrow />
        </Link>
      </div>
      {mobile && (
        <div className="nav-backdrop" aria-hidden="true" onClick={() => setMobile(false)} />
      )}
    </header>
  );
}
