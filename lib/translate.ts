import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Glossary, TranslatedCard, TranslationResult, YGOCard } from "@/types";
import { mergeGlossaryTerms, writeGlossary } from "@/lib/glossary";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

function buildPrompt(glossary: Glossary, targetLanguage: string, cards: YGOCard[]): string {
  const cardList = cards
    .map((c, i) => `Card ${i + 1}:\nName: ${c.name}\nDescription: ${c.desc}`)
    .join("\n\n");

  return `You are a professional Yu-Gi-Oh card translator specializing in ${targetLanguage}.
You have access to the following established glossary. You MUST use these exact translations whenever the term appears:

<glossary>
${JSON.stringify(glossary, null, 2)}
</glossary>

Return ONLY a valid JSON array. Each element must have this exact shape:
{
  "originalName": "string",
  "translatedName": "string (${targetLanguage})",
  "translatedDescription": "string (${targetLanguage})",
  "newGlossaryTerms": {
    "cardNames": { "English name": "${targetLanguage} translation" },
    "archetypes": { "English archetype": "${targetLanguage} translation" },
    "keywords": { "English keyword": "${targetLanguage} translation" }
  }
}

Rules:
- Translate card names and descriptions faithfully and consistently.
- Only include terms in newGlossaryTerms that are genuinely reusable (card names, archetypes, recurring game keywords).
- Do not include any text outside the JSON array.

Cards to translate:

${cardList}`;
}

export async function translateBatch(
  cards: YGOCard[],
  glossary: Glossary,
  _section: string,
  targetLanguage: string
): Promise<{ translated: TranslatedCard[]; updatedGlossary: Glossary }> {
  if (cards.length === 0) {
    return { translated: [], updatedGlossary: glossary };
  }

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const chunks = chunkArray(cards, 15);
  let currentGlossary = glossary;
  const allTranslated: TranslatedCard[] = [];

  for (const chunk of chunks) {
    const prompt = buildPrompt(currentGlossary, targetLanguage, chunk);

    let results: TranslationResult[] = [];

    const response = await model.generateContent(prompt);
    const text = response.response.text();

    // Strip markdown code fences if present
    const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "").trim();
    try {
      results = JSON.parse(cleaned) as TranslationResult[];
    } catch {
      throw new Error(`Gemini returned invalid JSON: ${cleaned.slice(0, 200)}`);
    }

    // Build TranslatedCard array, aligning by index
    for (let i = 0; i < chunk.length; i++) {
      const card = chunk[i];
      const result = results[i] ?? {
        originalName: card.name,
        translatedName: card.name,
        translatedDescription: card.desc,
      };

      allTranslated.push({
        id: card.id,
        name: card.name,
        translatedName: result.translatedName ?? card.name,
        desc: card.desc,
        translatedDescription: result.translatedDescription ?? card.desc,
      });

      currentGlossary = mergeGlossaryTerms(currentGlossary, result.newGlossaryTerms);
    }

    writeGlossary(currentGlossary);
  }

  return { translated: allTranslated, updatedGlossary: currentGlossary };
}
