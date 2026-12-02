"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, ScanLine, X } from "lucide-react";
import { ScrollProgress } from "@/components/ui/scroll-progress";
import { site } from "@/lib/site";
import { Wordmark } from "./wordmark";

type Series = {
  name: string;
  slug: string;
  subjects: { name: string; slug: string }[];
};
type Lists = { series: Series[] };

const linkCls =
  "group relative py-3 text-base font-medium whitespace-nowrap text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent max-md:border-b max-md:border-border md:py-6 md:text-base";

const itemCls =
  "block rounded-lg px-3 py-2 hover:bg-tint hover:text-accent focus-visible:outline-2 focus-visible:outline-accent";

// Two panes on desktop (series on the left, the hovered series' subjects on the right); an accordion on mobile.
// Closes on outside click, Escape, or choosing a link. "View all series" goes to the catalogue.
function SeriesMenu({
  series,
  onPick,
}: {
  series: Series[];
  onPick: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: MouseEvent) =>
      !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", out);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", out);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  if (series.length === 0) return null;
  const pick = () => {
    setOpen(false);
    onPick();
  };
  const current = series[active] ?? series[0];
  const subjectLinks = (x: Series, cls: string) => (
    <ul className={cls}>
      <li>
        <Link
          href={`/catalog/${x.slug}`}
          onClick={pick}
          className={`${itemCls} text-sm font-semibold`}
        >
          All {x.name}
        </Link>
      </li>
      {x.subjects.map((sub) => (
        <li key={sub.slug}>
          <Link
            href={`/catalog/${x.slug}/${sub.slug}`}
            onClick={pick}
            className={`${itemCls} text-sm text-foreground/80`}
          >
            {sub.name}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <div ref={ref} className="relative max-md:border-b max-md:border-border">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={`${linkCls} flex w-full items-center gap-1 max-md:border-0`}
      >
        Series
        <ChevronDown
          aria-hidden="true"
          className={`size-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="pb-2 md:absolute md:top-full md:left-1/2 md:z-50 md:w-[34rem] md:-translate-x-[35%] md:rounded-xl md:border md:border-border md:bg-background md:p-2 md:pb-2 md:shadow-lg">
          <div className="md:grid md:grid-cols-[13rem_1fr] md:gap-2">
            <ul className="md:max-h-[55vh] md:overflow-auto md:border-r md:border-border md:pr-2">
              {series.map((x, i) => (
                <li key={x.slug}>
                  <button
                    type="button"
                    aria-expanded={i === active}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => setActive(i === active ? -1 : i)}
                    className={`${itemCls} flex w-full items-center justify-between text-left text-base font-semibold max-md:pl-5 ${i === active ? "md:bg-tint md:text-accent" : ""}`}
                  >
                    {x.name}
                    <ChevronDown
                      aria-hidden="true"
                      className={`size-4 md:hidden ${i === active ? "rotate-180" : ""}`}
                    />
                  </button>
                  {i === active && subjectLinks(x, "pl-3 md:hidden")}
                </li>
              ))}
            </ul>
            <div className="max-md:hidden md:max-h-[55vh] md:overflow-auto">
              {current && subjectLinks(current, "")}
            </div>
          </div>
          <Link
            href="/catalog"
            onClick={pick}
            className="mt-2 block rounded-lg border-t border-border px-3 pt-3 pb-1 text-sm font-semibold text-accent hover:underline focus-visible:outline-2 focus-visible:outline-accent max-md:pl-5"
          >
            View all series &rarr;
          </Link>
        </div>
      )}
    </div>
  );
}

export function SiteHeader() {
  const [lists, setLists] = useState<Lists>({ series: [] });
  useEffect(() => {
    // Menus stay hidden if this fails; the fixed links always work.
    const controller = new AbortController();
    fetch("/api/nav", { signal: controller.signal })
      .then((r) => r.json() as Promise<Lists>)
      .then(setLists)
      .catch(() => {});
    return () => controller.abort();
  }, []);
  const [open, setOpen] = useState(false);
  const path = usePathname() ?? "";
  // Hash links (For schools) are sections of home, so they never mark a page as current.
  const current = (href: string) =>
    !href.includes("#") &&
    (path === href ||
      (href === "/catalog" &&
        (path.startsWith("/catalog/") || path.startsWith("/books/"))));
  return (
    <>
      <ScrollProgress className="h-1 from-[#eb2891] via-[#fdcc2d] to-[#2d5ba6]" />
      <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-[4.4rem] max-w-6xl 2xl:max-w-[100rem] items-center justify-between px-5">
          <Wordmark className="[&_img]:h-[50px]" />
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-md text-foreground md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
          <nav
            id="main-nav"
            aria-label="Main navigation"
            className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col border-b border-border bg-background px-5 py-2 shadow-lg md:static md:flex md:flex-row md:items-center md:gap-7 md:border-0 md:bg-transparent md:p-0 md:shadow-none`}
          >
            {site.nav.slice(0, 2).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                {...(item.external && {
                  target: "_blank",
                  rel: "noopener noreferrer",
                })}
                aria-current={current(item.href) ? "page" : undefined}
                className="group relative py-3 text-base font-medium whitespace-nowrap text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent max-md:border-b max-md:border-border max-md:last:border-0 md:py-6 md:text-base"
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none max-md:hidden"
                />
              </Link>
            ))}
            <SeriesMenu series={lists.series} onPick={() => setOpen(false)} />
            {site.nav.slice(2).map((item) =>
              item.href === "/scan" ? (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-5 py-2 text-base font-semibold whitespace-nowrap text-white shadow-sm transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent max-md:my-3 motion-reduce:transition-none"
                >
                  <ScanLine aria-hidden="true" className="size-4" />
                  {item.label}
                </Link>
              ) : (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  {...(item.external && {
                    target: "_blank",
                    rel: "noopener noreferrer",
                  })}
                  aria-current={current(item.href) ? "page" : undefined}
                  className="group relative py-3 text-base font-medium whitespace-nowrap text-foreground transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent aria-[current=page]:font-semibold aria-[current=page]:text-accent max-md:border-b max-md:border-border max-md:last:border-0 md:py-6 md:text-base"
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-px h-0.5 origin-left scale-x-0 bg-accent transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-aria-[current=page]:scale-x-100 motion-reduce:transition-none max-md:hidden"
                  />
                </Link>
              ),
            )}
          </nav>
        </div>
      </header>
    </>
  );
}
