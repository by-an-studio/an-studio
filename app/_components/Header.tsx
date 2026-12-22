"use client";
import { useLocale } from "next-intl";
import { useEffect, useState } from "react";
import { LiveDateTime } from "./LiveDateTime";
import { useMobileNav } from "./MobileNavContext";
import { Link, usePathname } from "../../i18n/navigation";

export function Header() {
  const locale = useLocale();
  const pathname = usePathname();
  const { open, toggle } = useMobileNav();
  const [scrolled, setScrolled] = useState(false);
  const isShop = pathname.startsWith("/shop");
  const isFFFEFCPage =
    pathname.startsWith("/services") ||
    pathname.startsWith("/client-application") ||
    pathname.startsWith("/work") ||
    pathname.startsWith("/privacy-policy");
  const headerBgRgb = isShop ? "255,253,232" : isFFFEFCPage ? "255,254,252" : "255,253,247";
  const smoothFadeMobile = (rgb: string) =>
    `linear-gradient(to bottom,
      rgba(${rgb},1) 0%,
      rgba(${rgb},0.984) 8.1%,
      rgba(${rgb},0.942) 15.5%,
      rgba(${rgb},0.88) 22.5%,
      rgba(${rgb},0.806) 29%,
      rgba(${rgb},0.723) 35.3%,
      rgba(${rgb},0.636) 41.2%,
      rgba(${rgb},0.545) 47.1%,
      rgba(${rgb},0.455) 52.9%,
      rgba(${rgb},0.364) 58.8%,
      rgba(${rgb},0.277) 64.7%,
      rgba(${rgb},0.194) 71%,
      rgba(${rgb},0.12) 77.5%,
      rgba(${rgb},0.058) 84.5%,
      rgba(${rgb},0.016) 91.9%,
      rgba(${rgb},0) 100%)`;
  const smoothFadeDesktop = (rgb: string) =>
    `linear-gradient(to bottom,
      rgba(${rgb},1) 0%,
      rgba(${rgb},0.984) 8.1%,
      rgba(${rgb},0.942) 15.5%,
      rgba(${rgb},0.88) 22.5%,
      rgba(${rgb},0.806) 29%,
      rgba(${rgb},0.723) 35.3%,
      rgba(${rgb},0.636) 41.2%,
      rgba(${rgb},0.545) 47.1%,
      rgba(${rgb},0.455) 52.9%,
      rgba(${rgb},0.364) 58.8%,
      rgba(${rgb},0.277) 64.7%,
      rgba(${rgb},0.194) 71%,
      rgba(${rgb},0.12) 77.5%,
      rgba(${rgb},0.058) 84.5%,
      rgba(${rgb},0.016) 91.9%,
      rgba(${rgb},0) 100%)`;
  const gradientStyleDesktop = { backgroundImage: smoothFadeDesktop(headerBgRgb) };
  // Con el menú responsive abierto, tanto la franja del notch/safe-area
  // (color plano) como el degradado del header (h-24) pasan a usar el color
  // de fondo del menú, para que no desentone con él.
  const mobileTopBarStyle = open ? { backgroundColor: "rgb(244,241,232)" } : { backgroundColor: `rgb(${headerBgRgb})` };
  const mobileGradientStyle = { backgroundImage: smoothFadeMobile(open ? "244,241,232" : headerBgRgb) };

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 10);
    }
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-40 py-5 px-5 transform-gpu">
      <div
        aria-hidden
        className="fixed top-0 inset-x-0 z-40 pointer-events-none transform-gpu"
        style={{ height: "env(safe-area-inset-top)", ...mobileTopBarStyle }}
      />
      <div
        aria-hidden
        className="header-gradient absolute inset-x-0 top-0 h-24 -z-10 pointer-events-none min-[1200px]:hidden"
        style={mobileGradientStyle}
      />
      <div
        aria-hidden
        className={`header-gradient hidden min-[1200px]:block absolute inset-x-0 top-0 h-[88px] -z-10 pointer-events-none transition-opacity duration-300 ${
          scrolled ? "opacity-100" : "opacity-0"
        }`}
        style={gradientStyleDesktop}
      />
      <div className="relative grid grid-cols-3 items-center min-[1200px]:flex min-[1200px]:flex-row min-[1200px]:justify-between min-[1200px]:h-[45px] text-[clamp(12px,0.9375vw,18px)] min-[1200px]:text-[clamp(9px,0.9375vw,15px)] font-normal">
        <div className="justify-self-start min-[1200px]:hidden">
          <Link href={pathname} locale={locale === "es" ? "en" : "es"} className="text-foreground relative -top-[1px]">
            {locale === "es" ? "EN" : "ES"}
          </Link>
        </div>

        <Link href="/" className="justify-self-center min-[1200px]:justify-self-auto no-hover-dim">
          <img
            src="/logo/an-studio.svg"
            alt="An Studio"
            width={120}
            height={23}
            style={{ width: "120px", height: "23px" }}
          />
        </Link>

        <div className="justify-self-end flex flex-row items-start gap-4 text-[14px] min-[1200px]:gap-8 min-[1200px]:text-[clamp(9px,0.9375vw,15px)]">
          <Link href={pathname} locale={locale === "es" ? "en" : "es"} className="hidden min-[1200px]:block text-foreground relative min-[1200px]:top-0">
            {locale === "es" ? "EN" : "ES"}
          </Link>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-label="Toggle navigation menu"
            className="min-[1200px]:hidden text-foreground relative -top-[1px] cursor-pointer touch-manipulation py-2 -my-2 w-[36px] text-left"
          >
            {open ? "Close" : "Menu"}
          </button>
          <div className="hidden min-[1200px]:block">
            <LiveDateTime />
          </div>
        </div>
      </div>
    </header>
  );
}
