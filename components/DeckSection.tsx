import type { TranslatedCard } from "@/types";
import CardItem from "@/components/CardItem";

interface Props {
  title: string;
  cards: TranslatedCard[] | null;
  isLoading: boolean;
}

function SkeletonCard() {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-2 animate-pulse">
      <div className="h-3 w-24 bg-gray-200 rounded" />
      <div className="h-5 w-36 bg-gray-300 rounded" />
      <div className="h-3 w-full bg-gray-200 rounded" />
      <div className="h-3 w-5/6 bg-gray-200 rounded" />
      <div className="h-3 w-4/6 bg-gray-200 rounded" />
    </div>
  );
}

export default function DeckSection({ title, cards, isLoading }: Props) {
  if (!isLoading && (cards === null || cards.length === 0)) return null;

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold text-gray-800 border-b border-gray-200 pb-2">
        {title}
        {cards && (
          <span className="ml-2 text-sm font-normal text-gray-400">({cards.length})</span>
        )}
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)
          : cards!.map((card) => <CardItem key={card.id} card={card} />)}
      </div>
    </section>
  );
}
