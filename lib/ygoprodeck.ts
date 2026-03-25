import type { DeckGroups, YGOCard } from "@/types";

const EXTRA_DECK_TYPES = [
  "Fusion Monster",
  "Synchro Monster",
  "XYZ Monster",
  "Link Monster",
];

function isExtraDeck(type: string): boolean {
  return EXTRA_DECK_TYPES.some((t) => type.includes(t));
}

function sortCards(cards: YGOCard[]): DeckGroups {
  const monsters: YGOCard[] = [];
  const spells: YGOCard[] = [];
  const traps: YGOCard[] = [];
  const extra: YGOCard[] = [];

  for (const card of cards) {
    if (isExtraDeck(card.type)) {
      extra.push(card);
    } else if (card.type.includes("Monster")) {
      monsters.push(card);
    } else if (card.type === "Spell Card") {
      spells.push(card);
    } else if (card.type === "Trap Card") {
      traps.push(card);
    }
  }

  return { monsters, spells, traps, extra };
}

export async function fetchDeckCards(deckName: string): Promise<DeckGroups> {
  const url = `https://db.ygoprodeck.com/api/v7/cardinfo.php?cardset=${encodeURIComponent(deckName)}`;

  const response = await fetch(url, {
    headers: { "User-Agent": "DeckTranslator/1.0" },
  });

  if (response.status === 429) {
    throw new Error("RATE_LIMITED");
  }
  if (!response.ok) {
    // YGOPRODeck returns 400 (not 404) when a cardset name doesn't match
    throw new Error("DECK_NOT_FOUND");
  }

  const json = await response.json();

  if (!json.data || !Array.isArray(json.data) || json.data.length === 0) {
    throw new Error("DECK_NOT_FOUND");
  }

  const cards: YGOCard[] = json.data.map((c: Record<string, unknown>) => ({
    id: c.id as number,
    name: c.name as string,
    type: c.type as string,
    desc: c.desc as string,
  }));

  return sortCards(cards);
}
