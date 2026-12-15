"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import {
  ChevronLeft, ChevronRight, CircleHelp,
  MessageCircle, Gamepad2,
  type LucideIcon,
  Music,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { langs } from "./localisation/create-lang";
import { useLanguage } from "./localisation/LanguageContext";

type App = {
  label: string;
  description: string;
  icon: LucideIcon;
  href?: string; // local path ("/games") or full URL ("https://...")
  newTab?: boolean; // open in a new tab instead of this one
};

// Served from your public folder: public/images/other/mountain-lake.png
const BACKGROUND_URL = "/images/other/mountain-lake.png";

const UTM = "?utm_source=unsplash&utm_medium=referral&utm_content=creditCopyText";

// Matches "https:", "mailto:" and so on, plus protocol-relative "//host"
const isFullUrl = (href: string) => /^([a-z][a-z\d+.-]*:|\/\/)/i.test(href);

type Props = {
  onLaunch?: (id: string, app: App) => void;
};

export default function Launcher({ onLaunch }: Props) {
  const { language, setLanguage, lang } = useLanguage();

  let baseDomain = window.location.hostname.split(".").slice(1).join(".") ? window.location.hostname.split(".").slice(1).join(".") : "sprx.lgbt.sh";

  const sharkordGenHref = `https://sharkord.${baseDomain}/`;
  const lyraGenHref = `https://lyra.${baseDomain}/`; 
  const strings = lang.src.pages.launcher;

  const [languageOpen, setLanguageOpen] = useState(false);
  const [version, setVersion] = useState(() => () => "");

  // The only thing you need to edit: add, remove or reorder entries here.
  const APPS = new Map<string, App>([
    ["games", { label: strings.games, description: strings.gamesDesc, icon: Gamepad2, href: "/games" }],
    ["chat", { label: strings.sharkord, description: strings.sharkordDesc, icon: MessageCircle, href: sharkordGenHref, newTab: true }],
    ["music", { label: strings.lyra, description: strings.lyraDesc, icon: Music, href: lyraGenHref, newTab: true }],
  ]);


  const entries = Array.from(APPS);
  const count = entries.length;

  useEffect(() => {
    const fetchVersion = async () => await fetch("/version.txt").then((r) => r.text()).catch(() => "");
    fetchVersion().then((v) => setVersion(() => () => v.trim()));
  }, []);

  const [active, setActive] = useState(0);
  const [launched, setLaunched] = useState<string | null>(null);

  const navigate = useNavigate();
  const rootRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const swiped = useRef(false);
  const lastWheel = useRef(0);

  const move = (step: number) => setActive((i) => (i + step + count) % count);

  const openHref = (href: string, newTab?: boolean) => {
    if (newTab) window.open(href, "_blank", "noopener,noreferrer");
    else if (isFullUrl(href)) window.location.assign(href);
    else navigate(href); // React Router, no page reload
  };

  const launch = (id: string, app: App) => {
    setLaunched(id);
    if (onLaunch) onLaunch(id, app);
    else if (app.href) openHref(app.href, app.newTab);
  };

  // Clear the "opening" message after a moment
  useEffect(() => {
    if (!launched) return;
    const timer = setTimeout(() => setLaunched(null), 1500);
    return () => clearTimeout(timer);
  }, [launched]);

  // Native listener: React's onWheel is passive, so it can't stop page scroll
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 10 || Date.now() - lastWheel.current < 250) return;
      lastWheel.current = Date.now();
      setActive((i) => (i + Math.sign(delta) + count) % count);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [count]);

  const onKeyDown = (e: KeyboardEvent) => {
    if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) rootRef.current?.focus();
    if (e.key === "ArrowLeft") move(-1);
    else if (e.key === "ArrowRight") move(1);
    else if (e.key === "Home") setActive(0);
    else if (e.key === "End") setActive(count - 1);
    else if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
      const entry = entries[active];
      if (entry) launch(...entry);
    } else return;
    e.preventDefault();
  };

  const onPointerDown = (e: PointerEvent) => {
    dragStart.current = e.clientX;
    swiped.current = false;
  };

  const onPointerUp = (e: PointerEvent) => {
    if (dragStart.current === null) return;
    const distance = e.clientX - dragStart.current;
    dragStart.current = null;
    if (Math.abs(distance) > 40) {
      swiped.current = true; // stops the swipe also counting as a click
      move(distance < 0 ? 1 : -1);
    }
  };

  if (count === 0) return null;

  const arrow =
    "rounded-full bg-white/10 p-3 text-white backdrop-blur transition hover:scale-110 hover:bg-white/25 active:scale-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";

  return (
    <div
      style={{
        // dark overlay on top of the photo keeps text readable
        backgroundImage: `linear-gradient(rgba(10, 10, 10, 0.7), rgba(10, 10, 10, 0.2)), url("${BACKGROUND_URL}")`,
      }}
      className="relative flex min-h-screen flex-col items-center justify-center gap-8 bg-neutral-950 bg-cover bg-center p-4 pb-14 text-white"
    >
      <div
        ref={rootRef}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
        aria-label="App launcher"
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        onPointerCancel={() => (dragStart.current = null)}
        className="relative h-80 w-full max-w-3xl touch-pan-y select-none overflow-hidden rounded-3xl outline-none focus-visible:ring-2 focus-visible:ring-white/40"
      >
        {entries.map(([id, app], i) => {
          // Shortest signed distance from the active card, so the loop wraps
          let offset = (i - active + count) % count;
          if (offset > count / 2) offset -= count;
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          const visible = distance <= 2;
          const Icon = app.icon;

          return (
            <div
              key={id}
              role="group"
              aria-roledescription="slide"
              aria-label={app.label}
              aria-hidden={!isActive}
              onClick={() => {
                if (!swiped.current && !isActive) {
                  rootRef.current?.focus();
                  setActive(i);
                }
              }}
              style={{
                transform: `translate(-50%, -50%) translateX(${offset * 135}px) scale(${1 - distance * 0.2})`,
                opacity: visible ? 1 : 0,
                filter: `brightness(${1 - distance * 0.25})`,
                zIndex: count - distance,
                pointerEvents: visible ? "auto" : "none",
              }}
              className={`absolute left-1/2 top-1/2 flex h-72 w-52 group flex-col items-center gap-3 rounded-3xl border-2 p-4 text-center shadow-2xl transition-all duration-500 ease-out motion-reduce:transition-none ${
                isActive
                  ? "border-white bg-neutral-800 text-neutral-200 hover:shadow-[0_0_40px_rgba(255,255,255,0.35)]"
                  : "cursor-pointer border-neutral-700 bg-neutral-800 text-neutral-200 hover:border-neutral-400"
              } ${launched === id ? "animate-pulse" : ""}`}
            >
              <Icon className="mt-4 h-14 w-14 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-110" strokeWidth={1.5} />
              <span className="text-lg font-semibold">{app.label}</span>
              <span className="text-sm leading-snug text-neutral-400">
                {app.description}
              </span>
              {/* Hidden rather than removed on side cards, so the layout doesn't jump */}
              <div className={`mt-auto flex items-center gap-2 ${isActive ? "" : "invisible"}`}>
                <button
                  type="button"
                  onClick={() => {
                    if (!swiped.current) launch(id, app);
                  }}
                  className="group/go flex items-center gap-1 rounded-full bg-white py-2 pl-5 pr-3 font-semibold text-neutral-900 transition hover:scale-105 hover:bg-neutral-200 hover:shadow-lg active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  {strings.go}
                  <ChevronRight className="h-5 w-5 transition-transform group-hover/go:translate-x-1" aria-hidden="true" />
                </button>
                {/* Docs: disabled for now. To enable, remove `disabled` and add an onClick */}
                <button
                  type="button"
                  disabled
                  aria-label={`${app.label} docs (unavailable)`}
                  className="rounded-full border border-neutral-600 p-2 text-neutral-200 transition hover:border-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <CircleHelp className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <p className="h-5 text-sm text-neutral-400" aria-live="polite" onClick={() => openHref("https://admin.sparkx3.lgbt.sh", true)} title={strings.clickToOpenAdminPanel}>
        {version()}
      </p>

      <div className="flex items-center gap-4">
        <button type="button" onClick={() => move(-1)} aria-label="Previous app" className={arrow}>
          <ChevronLeft className="h-5 w-5" />
        </button>
        <div className="flex gap-2">
          {entries.map(([id, app], i) => (
            <button
              key={id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Go to ${app.label}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all ${i === active ? "w-6 bg-white" : "w-2 bg-white/30 hover:bg-white/60"}`}
            />
          ))}
        </div>
        <button type="button" onClick={() => move(1)} aria-label="Next app" className={arrow}>
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <footer className="absolute inset-x-0 bottom-0 p-4 text-center text-xs text-neutral-300">
        {strings.photoBy}{" "}
        <a
          href={`https://unsplash.com/@lucamicheli${UTM}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 transition hover:text-white"
        >
          Luca Micheli
        </a>{" "}
        {strings.on}{" "}
        <a
          href={`https://unsplash.com/photos/vestrahorn-mountain-reflected-on-icelandic-beach-ruWkmt3nU58${UTM}`}
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 transition hover:text-white"
        >
          {strings.unsplash}
        </a>
      </footer>
      <div className="absolute right-5 bottom-5 flex items-center gap-2">      
        {languageOpen && (
          <div
            className="
              absolute right-0 bottom-11 z-50 min-w-40
              overflow-hidden rounded-lg border border-zinc-700
              bg-zinc-900 p-1 shadow-xl
            "
          >
            {Object.entries(langs).map(([code, languageData]) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setLanguage(code);
                  setLanguageOpen(false);
                }}
                className={`
                  flex w-full items-center gap-2 rounded-md
                  px-3 py-2 text-left text-sm transition
                  hover:bg-zinc-800
                  ${
                    language === code
                      ? "bg-zinc-800 text-white"
                      : "text-zinc-300"
                  }
                `}
              >
                <span className="w-6 text-center">
                  {languageData?.icon}
                </span>
      
                <span>
                  {languageData?.displayName.replace(
                    `${languageData?.icon} `,
                    ""
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
        <button
          type="button"
          title="Language"
          aria-label="Language"
          aria-expanded={languageOpen}
          onClick={() => setLanguageOpen((open) => !open)}
          className="
            flex h-9 w-9 cursor-pointer items-center justify-center
            rounded border border-zinc-700 bg-zinc-800
            text-base leading-none transition
            hover:border-zinc-500 hover:bg-zinc-700
          "
        >
          {lang.icon}
        </button>
      </div>
    </div>
  );
}