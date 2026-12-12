
import { useEffect, useMemo, useState } from "react";
import {
  Atom, Brain, ChefHat, ChessPawn,
  Clock, ChevronDown, ChevronRight, Football,
  Joystick, Motorbike, PersonRunning, Pointer,
  Puzzle, Skull, Sofa, Sword,
  BoxDashed, type LucideIcon,
} from "lucide-react";

import type { Game } from "../../types/game";
import { useLanguage } from "../../../localisation/LanguageContext";
import GameCard from "../GameCard/GameCard";

interface Props {
  title: string;
  games: Game[];
}

const TAG_ICONS: Partial<Record<string, LucideIcon>> = {
  action: Sword,
  arcade: Joystick,
  "brain-break": Brain,
  casual: Sofa,
  clicker: Pointer,
  cooking: ChefHat,
  horror: Skull,
  idle: Clock,
  physics: Atom,
  platformer: PersonRunning,
  puzzle: Puzzle,
  racing: Motorbike,
  simulation: BoxDashed,
  sports: Football,
  strategy: ChessPawn,
};

const ICON_CLASS = "text-sky-800";

export default function GameRow({ title, games }: Props) {
  const { lang } = useLanguage();

  const strings = lang.src.pages.home;
  const tags = lang.src.tags;
  const isSearchResults = title === strings.searchResults;

  const [isCollapsed, setIsCollapsed] = useState(
    () => !isSearchResults
  );

  useEffect(() => {
    if (isSearchResults) {
      setIsCollapsed(false);
    }
  }, [isSearchResults]);

  const gamesSorted = useMemo(
    () => [...games].sort((a, b) => a.title.localeCompare(b.title)),
    [games]
  );

  const displayTitle = isSearchResults
    ? strings.searchResults
    : tags[title] ?? title;

  const TagIcon = TAG_ICONS[title];
  const ChevronIcon = isCollapsed ? ChevronRight : ChevronDown;

  return (
    <section className="mt-4">
      <div className="mb-3 flex items-center">
        <button
          type="button"
          onClick={() => setIsCollapsed((collapsed) => !collapsed)}
          aria-expanded={!isCollapsed}
          className="flex min-w-0 items-center text-left"
        >
          <ChevronIcon
            size={20}
            className={`${ICON_CLASS} shrink-0`}
            aria-hidden="true"
          />

          {TagIcon && (
            <TagIcon
              size={20}
              className={`${ICON_CLASS} ml-1 shrink-0`}
              aria-hidden="true"
            />
          )}

          <span className="pl-3 text-xl font-bold text-white">
            {displayTitle}
          </span>
        </button>
      </div>

      {!isCollapsed && (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(144px,1fr))] gap-3">
          {gamesSorted.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </section>
  );
}
