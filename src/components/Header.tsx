import { useEffect, useRef, useState } from 'react';

// Sticky top header. Interactive parts (mobile menu, Diseases dropdown and the
// current-page marker) are React; the rest is static markup.
// Logo: public/images/logo.png, taken from the existing site. The owner's own
// logo file (SVG or PNG) should replace it when supplied (see docs/plan/01-migration-plan.md).
// All text and links come in as props from BaseLayout, already in the page's language
// and with the site's base path, so this file holds no visible text.
export interface HeaderLink {
  label: string;
  href: string;
}

export interface HeaderProps {
  homeHref: string;
  logoSrc: string;
  brandName: string;
  mainNav: HeaderLink[];
  diseaseNav: HeaderLink[];
  bookingHref: string;
  // Other languages this page is published in; empty when there is none.
  languages: (HeaderLink & { lang: string })[];
  text: {
    logoAlt: string;
    menu: string;
    mainNavLabel: string;
    diseases: string;
    booking: string;
    call: string;
  };
}

export default function Header({ homeHref, logoSrc, brandName, mainNav, diseaseNav, bookingHref, languages, text }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [diseasesOpen, setDiseasesOpen] = useState(false);
  const [path, setPath] = useState('');
  const dropRef = useRef<HTMLDivElement>(null);

  // Read the current path after mount so the active link can be marked.
  useEffect(() => {
    setPath(window.location.pathname);
  }, []);

  // Close the Diseases dropdown on outside click or Escape.
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (dropRef.current && !dropRef.current.contains(e.target as Node)) {
        setDiseasesOpen(false);
      }
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setDiseasesOpen(false);
    }
    document.addEventListener('click', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const isActive = (href: string) => path === href;
  const diseaseActive = diseaseNav.some((d) => isActive(d.href));

  const linkClass = (active: boolean) =>
    `inline-flex items-center gap-1 border-b-2 py-1 text-sm font-medium leading-tight no-underline transition-colors ${
      active
        ? 'border-navy text-navy'
        : 'border-transparent text-body hover:border-navy/40 hover:text-navy'
    }`;

  const callButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-md border border-navy px-4 py-2 text-sm font-semibold leading-none text-navy no-underline transition-colors hover:bg-sky';
  // Link to this page in another language, with a globe icon so it does not read as a menu item.
  const languageLink = (l: HeaderProps['languages'][number], extra: string) => (
    <a
      key={l.lang}
      href={l.href}
      lang={l.lang}
      hrefLang={l.lang}
      className={`inline-flex items-center gap-1.5 text-sm font-medium leading-none text-body no-underline transition-colors hover:text-navy ${extra}`}
    >
      <svg className="size-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
      </svg>
      {l.label}
    </a>
  );

  const bookButtonClass =
    'inline-flex items-center justify-center gap-2 rounded-md bg-navy px-4 py-2 text-sm font-semibold leading-none text-white no-underline transition-colors hover:bg-navy-hover hover:text-white';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-line bg-white">
      <div className="relative mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-2 md:px-6">
        <a href={homeHref} aria-label={brandName} className="inline-flex shrink-0 items-center no-underline">
          <img
            src={logoSrc}
            alt={text.logoAlt}
            width="1410"
            height="723"
            className="h-10 w-auto md:h-11"
          />
        </a>

        <button
          type="button"
          aria-label={text.menu}
          aria-expanded={mobileOpen}
          aria-controls="main-nav"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center justify-center rounded-md border border-line p-1.5 text-navy md:hidden"
        >
          {mobileOpen ? (
            <svg className="size-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          ) : (
            <svg className="size-[22px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          )}
        </button>

        <nav
          id="main-nav"
          aria-label={text.mainNavLabel}
          className={`${mobileOpen ? 'flex' : 'hidden'} absolute inset-x-0 top-full flex-col gap-1 border-t border-line bg-white px-4 pt-3 pb-5 shadow-[0_12px_24px_rgba(46,49,146,0.08)] md:static md:flex md:flex-1 md:flex-row md:items-center md:justify-end md:gap-6 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
        >
          <a href={mainNav[0].href} aria-current={isActive(mainNav[0].href) ? 'page' : undefined} className={`${linkClass(isActive(mainNav[0].href))} py-2.5 md:py-1`}>
            {mainNav[0].label}
          </a>

          {/* Diseases dropdown: click toggles on all sizes, hover opens on desktop */}
          <div ref={dropRef} className="group relative">
            <button
              type="button"
              aria-expanded={diseasesOpen}
              aria-controls="diseases-menu"
              onClick={(e) => {
                e.stopPropagation();
                setDiseasesOpen((v) => !v);
              }}
              className={`${linkClass(diseaseActive)} w-full cursor-pointer bg-transparent py-2.5 md:w-auto md:py-1`}
            >
              <span>{text.diseases}</span>
              <svg
                className={`size-2.5 transition-transform duration-200 ${diseasesOpen ? 'rotate-180' : ''}`}
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="2.5 4.5 6 8 9.5 4.5" />
              </svg>
            </button>
            <div
              id="diseases-menu"
              className={`${diseasesOpen ? 'block' : 'hidden'} w-full pl-3 md:absolute md:left-0 md:top-full md:w-auto md:pt-2 md:pl-0 md:group-hover:block`}
            >
              {/* The top padding above keeps the hover area connected to the button, so the menu stays open while the pointer moves down. */}
              <div className="md:min-w-[210px] md:rounded-md md:border md:border-line md:bg-white md:py-1.5 md:shadow-[0_12px_28px_rgba(46,49,146,0.14)]">
              {diseaseNav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={isActive(item.href) ? 'page' : undefined}
                  className={`block whitespace-nowrap px-3.5 py-2 text-sm no-underline hover:bg-sky/60 ${
                    isActive(item.href) ? 'font-semibold text-navy' : 'text-body'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              </div>
            </div>
          </div>

          {mainNav.slice(1).map((item) => (
            <a
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`${linkClass(isActive(item.href))} py-2.5 md:py-1`}
            >
              {item.label}
            </a>
          ))}

          {/* Mobile: both actions and the language links inside the menu */}
          <div className="mt-3 flex flex-col gap-2.5 md:hidden">
            <a href={bookingHref} target="_blank" rel="noopener noreferrer" className={bookButtonClass}>
              {text.booking}
            </a>
            <a href="#patna-clinic" className={callButtonClass}>
              {text.call}
            </a>
            {languages.map((l) => languageLink(l, 'justify-center py-2.5'))}
          </div>
        </nav>

        {/* Desktop: the language links and both actions always visible in the top bar */}
        <div className="hidden shrink-0 items-center gap-2.5 md:flex">
          {languages.map((l) => languageLink(l, 'mr-1 border-l border-line py-1 pl-3'))}
          <a href="#patna-clinic" className={callButtonClass}>
            {text.call}
          </a>
          <a href={bookingHref} target="_blank" rel="noopener noreferrer" className={bookButtonClass}>
            {text.booking}
          </a>
        </div>
      </div>
    </header>
  );
}
