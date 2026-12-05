
import type { Game } from "../../types/game";

import { useEffect, useState } from "react";
import GameCard from "../GameCard/GameCard";
import { useLanguage } from "../../../localisation/LanguageContext";
import { ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  title: string;
  games: Game[];
}

export default function GameRow({ title, games }: Props) {
  const strings = useLanguage().lang.src.pages.home;
  const tags = useLanguage().lang.src.tags;
  const gamesSorted = [...games].sort((a, b) => a.title.localeCompare(b.title));

  const [isCollapsed, setIsCollapsed] = useState(true);

  useEffect(() => {
    if (title === strings.searchResults) {
      setIsCollapsed(false);
    }
  }, [title, strings.searchResults]);

  const displayTitle =
    title === strings.searchResults
      ? strings.searchResults
      : tags[title] ?? title;

  return (
    <section className="mt-4">
      <div className="mb-3 flex items-center">
        {isCollapsed ? (
          <ChevronRight size={20} className="text-sky-800 font-bold" />
        ) : (
          <ChevronDown size={20} className="text-sky-800 font-bold" />
        )}
        <h2
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="
            pl-3
            text-xl
            font-bold
            text-white
            cursor-pointer
          "
        >
          {displayTitle}
        </h2>
      </div>

      {!isCollapsed && (
        <div
          className="
            grid
            grid-cols-[repeat(auto-fill,minmax(144px,1fr))]
            gap-3
          "
        >
          {gamesSorted.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}
    </section>
  );
}
