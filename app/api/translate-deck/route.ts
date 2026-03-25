import { fetchDeckCards } from "@/lib/ygoprodeck";
import { readGlossary } from "@/lib/glossary";
import { translateBatch } from "@/lib/translate";
import type { DeckGroups, StreamEvent } from "@/types";

export async function POST(request: Request) {
  const { deckName, targetLanguage } = await request.json();

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      function emit(event: StreamEvent) {
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      }

      try {
        emit({ type: "status", message: "Fetching deck from YGOPRODeck…" });

        let groups: DeckGroups;
        try {
          groups = await fetchDeckCards(deckName);
        } catch (e) {
          const code = (e as Error).message;
          const message =
            code === "DECK_NOT_FOUND"
              ? `Deck "${deckName}" was not found. Check the exact set name on YGOPRODeck.`
              : code === "RATE_LIMITED"
              ? "YGOPRODeck API rate limit hit. Please try again in a moment."
              : "Failed to fetch deck data. Check your connection and try again.";
          emit({ type: "error", message });
          controller.close();
          return;
        }

        let glossary = readGlossary();

        const sections: Array<{
          key: keyof DeckGroups;
          label: "monsters" | "spells" | "traps" | "extra";
        }> = [
          { key: "monsters", label: "monsters" },
          { key: "spells", label: "spells" },
          { key: "traps", label: "traps" },
          { key: "extra", label: "extra" },
        ];

        for (const { key, label } of sections) {
          const cards = groups[key];
          if (cards.length === 0) continue;

          emit({
            type: "status",
            message: `Translating ${label} (${cards.length} card${cards.length !== 1 ? "s" : ""})…`,
          });

          const result = await translateBatch(cards, glossary, label, targetLanguage);
          glossary = result.updatedGlossary;

          emit({ type: "section", section: label, cards: result.translated });
        }

        emit({ type: "done" });
      } catch (e) {
        console.error("translate-deck error:", e);
        try {
          controller.enqueue(
            encoder.encode(
              JSON.stringify({ type: "error", message: "An unexpected error occurred." }) + "\n"
            )
          );
        } catch {
          // stream already closed
        }
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
