import fs from "fs";
import path from "path";
import type { Glossary, TranslationResult } from "@/types";

const GLOSSARY_PATH = path.join(process.cwd(), "data", "glossary.json");

const EMPTY_GLOSSARY: Glossary = {
  cardNames: {},
  archetypes: {},
  keywords: {},
};

export function readGlossary(): Glossary {
  try {
    const raw = fs.readFileSync(GLOSSARY_PATH, "utf-8");
    return JSON.parse(raw) as Glossary;
  } catch {
    return { ...EMPTY_GLOSSARY, cardNames: {}, archetypes: {}, keywords: {} };
  }
}

export function writeGlossary(glossary: Glossary): void {
  fs.writeFileSync(GLOSSARY_PATH, JSON.stringify(glossary, null, 2), "utf-8");
}

export function mergeGlossaryTerms(
  existing: Glossary,
  newTerms: TranslationResult["newGlossaryTerms"]
): Glossary {
  if (!newTerms) return existing;
  return {
    // Existing entries win — spread new first, existing last
    cardNames: { ...newTerms.cardNames, ...existing.cardNames },
    archetypes: { ...newTerms.archetypes, ...existing.archetypes },
    keywords: { ...newTerms.keywords, ...existing.keywords },
  };
}
