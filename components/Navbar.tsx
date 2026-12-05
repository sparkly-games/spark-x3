
import { Search, X } from "lucide-react";
import { useState } from "react";

import { useLanguage } from "../src/localisation/LanguageContext";


interface NavbarProps {
  onSearch?: (query: string) => void;
  ver?: string;
  showSearch?: boolean;
}

export default function Navbar({ onSearch, ver, showSearch }: NavbarProps) {
  const { lang } = useLanguage();
  const strings = lang.src.pages.home; // FOR TEXT LOCALISATION

  const [search, setSearch] = useState("");

  function handleSearch(value: string) {
    setSearch(value);
    onSearch?.(value);
  }

  function clearSearch() {
    setSearch("");
    onSearch?.("");
  }

  return (
    <nav
      className="
        fixed
        top-0
        z-50
        grid
        h-14
        w-full
        grid-cols-[1fr_minmax(0,448px)_1fr]
        items-center
        gap-4
        border-b
        border-zinc-700
        bg-zinc-900
        px-5
        flex
      "
    >
      {/* Left: Logo */}
      <div className="flex min-w-0 items-center gap-4 justify-self-start">
        <button
          type="button"
          className="
            flex
            shrink-0
            cursor-pointer
            items-center
            gap-2
            text-xl
            font-bold
            text-sky-400
            transition
            hover:text-sky-300
          "
          onClick={() => {
            window.location.href = "/";
          }}
        >
          <span>{strings.title}</span>

          {ver !== "Unknown" && ver && (
            <span className="text-xs font-normal text-gray-200">
              {ver}
            </span>
          )}
        </button>

        <div className="h-5 w-px bg-zinc-700 m-5" />
      </div>

      {/* Centre: Search */}
        <div
          className={`
            flex w-full min-w-0 items-center gap-2
            ${showSearch ? "rounded-lg border border-zinc-700 bg-zinc-800" : ""}
            px-3 py-2
            focus-within:border-zinc-500
          `}
        >
        {showSearch && (
          <>
          <Search size={17} className="shrink-0 text-zinc-500" />

          <input
            type="text"
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder={strings.searchPlaceholder}
            className="
              min-w-0 flex-1 bg-transparent
              text-sm text-white outline-none
              placeholder:text-zinc-500
            "
            aria-label="Search games"
          />

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="shrink-0 text-zinc-500 transition hover:text-white"
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
          </>
        )}
        </div>
    </nav>
  );
}
