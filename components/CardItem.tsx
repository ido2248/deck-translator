import type { TranslatedCard } from "@/types";

interface Props {
  card: TranslatedCard;
}

export default function CardItem({ card }: Props) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm flex flex-col gap-2">
      <p className="text-xs text-gray-400 uppercase tracking-wide">{card.name}</p>
      <h3 className="text-base font-bold text-gray-900" dir="rtl">
        {card.translatedName}
      </h3>
      <p className="text-sm text-gray-700 leading-relaxed" dir="rtl">
        {card.translatedDescription}
      </p>
    </div>
  );
}
