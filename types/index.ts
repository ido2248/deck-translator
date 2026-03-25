export interface YGOCard {
  id: number;
  name: string;
  type: string;
  desc: string;
}

export interface DeckGroups {
  monsters: YGOCard[];
  spells: YGOCard[];
  traps: YGOCard[];
  extra: YGOCard[];
}

export interface TranslatedCard {
  id: number;
  name: string;
  translatedName: string;
  desc: string;
  translatedDescription: string;
}

export interface DeckResult {
  monsters: TranslatedCard[];
  spells: TranslatedCard[];
  traps: TranslatedCard[];
  extra: TranslatedCard[];
}

export interface Glossary {
  cardNames: Record<string, string>;
  archetypes: Record<string, string>;
  keywords: Record<string, string>;
}

export interface TranslationResult {
  originalName: string;
  translatedName: string;
  translatedDescription: string;
  newGlossaryTerms?: {
    cardNames?: Record<string, string>;
    archetypes?: Record<string, string>;
    keywords?: Record<string, string>;
  };
}

export type StreamEvent =
  | { type: "status"; message: string }
  | { type: "section"; section: "monsters" | "spells" | "traps" | "extra"; cards: TranslatedCard[] }
  | { type: "done" }
  | { type: "error"; message: string };
