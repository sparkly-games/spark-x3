import Navbar from "../../../../components/Navbar";
import GameRow from "../../components/GameRow/GameRow";
import AnnouncementPanel from "../../components/AnnouncementPanel/AnnouncementPanel";

import { games } from "../../data/games";

import { useLanguage } from "../../../localisation/LanguageContext";
import { langs } from "../../../localisation/create-lang";

import { Key, Megaphone, Trash2 } from "lucide-react";

import { useRef, useState, useEffect } from "react";

import { useAnnouncements } from "../../hooks/useAnnouncements";
import { getDeviceId } from "../../lib/deviceId";

export default function Home() {

  const { language, setLanguage, lang } = useLanguage();
  const strings = lang.src.pages.home;
  
  const [languageOpen, setLanguageOpen] = useState(false);

  const decodeIfBase64 = (text: string) => {
    try {
      return atob(text);
    } catch {
      return text;
    }
  };

  const [ver, setVersion] = useState(". . .");

  useEffect(() => {
    const fetchVersion = async () => {
      const versionFetched = await fetch("/version.txt")
        .then(data => data.text())
        .then(data => decodeIfBase64(data))
        .then(data => { if(data.length >= 60) data = "Unknown"; return data; })

      setVersion(versionFetched);
    };

    fetchVersion();
  }, []);

  const tags = [
    ...new Set(
      games.flatMap((game) => game.tags)
    ),
  ].sort((a, b) => a.localeCompare(b));

  const [open, setOpen] = useState(false);
  const [showDeviceId, setShowDeviceId] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);

  const [search, setSearch] = useState("");

  const [unlockCode, setUnlockCode] = useState("");
  const [unlockError, setUnlockError] = useState("");

  const lastGamesTap = useRef(0);
  const showSearch = true;

  const deviceId = getDeviceId();

  const {
    announcements,
    unreadAnnouncements,
    unreadCount,
    markRead,
    markAllRead,
  } = useAnnouncements();

  const filteredGames = games.filter((game) => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return true;
    }

    return (
      game.title.toLowerCase().includes(query) ||
      game.tags.some((tag) =>
        tag.toLowerCase().includes(query)
      )
    );
  });

  function handleGamesTap() {
    const now = Date.now();

    if (now - lastGamesTap.current < 350) {
      setShowDeviceId(true);
    }

    lastGamesTap.current = now;
  }

  function handleUnlock() {
    const code = unlockCode.trim();

    if (!code) {
      setUnlockError(strings.unlockErrorNoCode);
      return;
    }

    // Replace this with your actual unlock code.
    if (code !== "CLE4N-SPRX3") {
      setUnlockError(strings.unlockErrorInvalidCode);
      return;
    }

    // 6 hours from now.
    const expiresAt =
      Date.now() + 6 * 60 * 60 * 1000;

    localStorage.setItem(
      "sparkx3:broken-games-unlock",
      String(expiresAt)
    );

    setUnlockCode("");
    setUnlockError("");
    setShowUnlock(false);
    setShowDeviceId(false);

    // Refresh so GameCards immediately see the unlock.
    window.location.reload();
  }

  return (
    <main
      className="
        min-h-screen
        bg-zinc-950
        text-white
      "
    >
      <Navbar onSearch={setSearch} { ...{ showSearch, ver } }/>

      <div className="mx-auto max-w-7xl px-5 pb-16 pt-20">
        {/* Welcome header */}
        <header
          className="
            relative
            mb-8
            flex
            items-center
            justify-between
            rounded-md
            border
            border-zinc-800
            bg-zinc-900
            px-5
            py-4
          "
        >
          <div>
            <h1 className="text-2xl font-bold">
              {strings.title}{" "}
              <span
                onClick={handleGamesTap}
                className="
                  cursor-default
                  select-none
                "
              >
                {strings.games}
              </span>
            </h1>

            <p className="mt-1 text-sm text-zinc-400">
              {strings.subline}
            </p>
          </div>

          {/* Announcements */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="
                relative
                rounded-md
                p-2
                text-zinc-400
                transition
                hover:bg-zinc-800
                hover:text-white
              "
              aria-label="Announcements"
            >
              <Megaphone size={21} />

              {unreadCount > 0 && (
                <span
                  className="
                    absolute
                    -right-1
                    -top-1
                    flex
                    min-h-4
                    min-w-4
                    items-center
                    justify-center
                    rounded-full
                    bg-red-500
                    px-1
                    text-[10px]
                    font-bold
                    leading-none
                    text-white
                  "
                >
                  {unreadCount > 99
                    ? "99+"
                    : unreadCount}
                </span>
              )}
            </button>

            {open && (
              <AnnouncementPanel
                announcements={announcements}
                unreadAnnouncements={
                  unreadAnnouncements
                }
                onRead={markRead}
                onMarkAllRead={markAllRead}
              />
            )}
          </div>
        </header>

        {/* Games */}
        {search.trim() ? (
          filteredGames.length > 0 ? (
            <GameRow
              title={strings.searchResults}
              games={filteredGames}
            />
          ) : (
            <div className="py-16 text-center">
              <p className="text-sm text-zinc-500">
                {strings.noGamesFound} "{search.trim()}"
              </p>
            </div>
          )
        ) : (
          <>
            {/* Game categories */}
            {tags.map((tag) => {
              const taggedGames = games.filter(
                (game) => game.tags.includes(tag)
              );

              if (taggedGames.length === 0) {
                return null;
              }

              return (
                <GameRow
                  key={tag}
                  title={tag}
                  games={taggedGames}
                />
              );
            })}
          </>
        )}
      </div>

      {/* Device reference modal */}
      {showDeviceId && (
        <div
          className="
            fixed
            inset-0
            z-50
            flex
            items-center
            justify-center
            bg-black/70
            p-5
          "
          onClick={() => setShowDeviceId(false)}
        >
          <div
            className="
              w-full
              max-w-md
              rounded-xl
              border
              border-zinc-800
              bg-zinc-900
              p-6
              shadow-2xl
            "
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold">
                  {strings.deviceReference}
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                  {strings.deviceReferenceHelptext}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowDeviceId(false)
                }
                className="
                  rounded-md
                  px-2
                  py-1
                  text-xl
                  leading-none
                  text-zinc-400
                  hover:bg-zinc-800
                  hover:text-white
                "
                aria-label="Close"
              >
                ×
              </button>
            </div>

            {/* Device ID + key button */}
            <div
              className="
                mt-5
                flex
                items-center
                gap-2
                rounded-lg
                border
                border-zinc-800
                bg-zinc-950
                p-3
              "
            >
              <code
                className="
                  min-w-0
                  flex-1
                  break-all
                  text-sm
                  text-zinc-200
                "
              >
                {deviceId}
              </code>

              <button
                type="button"
                onClick={() => {
                  setShowUnlock(true);
                  setUnlockError("");
                }}
                className="
                  shrink-0
                  rounded-md
                  p-2
                  text-zinc-500
                  transition
                  hover:bg-zinc-800
                  hover:text-white
                "
                aria-label="Unlock broken games"
                title="Unlock broken games"
              >
                <Key size={17} />
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                setShowDeviceId(false)
              }
              className="
                mt-4
                w-full
                rounded-lg
                bg-white
                px-4
                py-2
                font-semibold
                text-black
                transition
                hover:bg-zinc-200
              "
            >
              {strings.close}
            </button>
          </div>
        </div>
      )}

      {/* Unlock broken games modal */}
      {showUnlock && (
        <div
          className="
            fixed
            inset-0
            z-[60]
            flex
            items-center
            justify-center
            bg-black/70
            p-5
          "
          onClick={() => setShowUnlock(false)}
        >
          <div
            className="
              w-full
              max-w-md
              rounded-xl
              border
              border-zinc-800
              bg-zinc-900
              p-6
              shadow-2xl
            "
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div
                  className="
                    mb-3
                    flex
                    h-10
                    w-10
                    items-center
                    justify-center
                    rounded-lg
                    bg-zinc-800
                  "
                >
                  <Key
                    size={20}
                    className="text-zinc-300"
                  />
                </div>

                <h2 className="text-lg font-bold">
                  {strings.unlockBrokenGames}
                </h2>

                <p className="mt-1 text-sm text-zinc-400">
                  {strings.unlockBrokenGamesHelptext}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setShowUnlock(false)
                }
                className="
                  rounded-md
                  px-2
                  py-1
                  text-xl
                  leading-none
                  text-zinc-400
                  hover:bg-zinc-800
                  hover:text-white
                "
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <input
              type="text"
              value={unlockCode}
              onChange={(event) => {
                setUnlockCode(event.target.value);
                setUnlockError("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  handleUnlock();
                }
              }}
              placeholder={strings.brokenGamesTextInputPlaceholder}
              autoFocus
              className="
                mt-5
                w-full
                rounded-lg
                border
                border-zinc-700
                bg-zinc-950
                px-4
                py-3
                text-sm
                text-white
                outline-none
                placeholder:text-zinc-600
                focus:border-zinc-500
              "
            />

            {unlockError && (
              <p className="mt-2 text-sm text-red-400">
                {unlockError}
              </p>
            )}

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleUnlock}
                className="
                  flex-1
                  rounded-lg
                  bg-white
                  px-4
                  py-2
                  font-semibold
                  text-black
                  transition
                  hover:bg-zinc-200
                "
              >
                {strings.unlockModalButtonText}
              </button>

              <button
                type="button"
                onClick={() => {
                  localStorage.removeItem(
                    "sparkx3:broken-games-unlock"
                  );

                  setUnlockCode("");
                  setUnlockError("");
                  setShowUnlock(false);

                  window.location.reload();
                }}
                className="
                  flex
                  w-10
                  shrink-0
                  items-center
                  justify-center
                  rounded-lg
                  border
                  border-zinc-700
                  text-zinc-500
                  transition
                  hover:border-red-500/40
                  hover:bg-red-500/10
                  hover:text-red-400
                "
                aria-label="Revoke access"
                title="Revoke access"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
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
    </main>
  );
}