"use client";

import { useState } from "react";
import type { DeckResult, StreamEvent } from "@/types";
import DeckSection from "@/components/DeckSection";
import GlossaryViewer from "@/components/GlossaryViewer";

const SECTION_LABELS: Record<keyof DeckResult, string> = {
  monsters: "Monsters",
  spells: "Spells",
  traps: "Traps",
  extra: "Extra Deck",
};

const SECTIONS: (keyof DeckResult)[] = ["monsters", "spells", "traps", "extra"];

export default function Home() {
  const [deckName, setDeckName] = useState("");
  const [isTranslating, setIsTranslating] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [result, setResult] = useState<Partial<DeckResult>>({});
  const [error, setError] = useState<string | null>(null);
  const [glossaryRefreshTrigger, setGlossaryRefreshTrigger] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  async function handleTranslate(e: React.FormEvent) {
    e.preventDefault();
    if (!deckName.trim() || isTranslating) return;

    setIsTranslating(true);
    setHasStarted(true);
    setResult({});
    setError(null);
    setStatusMessage("Starting…");

    try {
      const response = await fetch("/api/translate-deck", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deckName: deckName.trim(), targetLanguage: "Hebrew" }),
      });

      if (!response.body) {
        setError("No response body received.");
        setIsTranslating(false);
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop()!;

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event: StreamEvent = JSON.parse(line);

            if (event.type === "status") {
              setStatusMessage(event.message);
            } else if (event.type === "section") {
              setResult((prev) => ({ ...prev, [event.section]: event.cards }));
              setGlossaryRefreshTrigger((t) => t + 1);
            } else if (event.type === "done") {
              setIsTranslating(false);
              setStatusMessage("");
            } else if (event.type === "error") {
              setError(event.message);
              setIsTranslating(false);
              setStatusMessage("");
            }
          } catch {
            // malformed line, skip
          }
        }
      }
    } catch {
      setError("Network error. Please check your connection.");
      setIsTranslating(false);
      setStatusMessage("");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col gap-8">
        {/* Header */}
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-bold text-gray-900">Yu-Gi-Oh Deck Translator</h1>
          <p className="text-gray-500">
            Enter a structure deck name and translate all cards to Hebrew.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleTranslate} className="flex gap-3">
          <input
            type="text"
            value={deckName}
            onChange={(e) => setDeckName(e.target.value)}
            placeholder='e.g. "Structure Deck: Rise of the True Dragons"'
            disabled={isTranslating}
            className="flex-1 rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400
              focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
              disabled:bg-gray-100 disabled:text-gray-400"
          />
          <button
            type="submit"
            disabled={isTranslating || !deckName.trim()}
            className="px-6 py-3 rounded-lg bg-blue-600 text-white font-semibold
              hover:bg-blue-700 active:bg-blue-800 transition-colors
              disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
          >
            {isTranslating ? "Translating…" : "Translate"}
          </button>
        </form>

        {/* Status */}
        {statusMessage && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <span className="inline-block w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            {statusMessage}
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-5 py-4 text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Deck sections */}
        {hasStarted && (
          <div className="flex flex-col gap-8">
            {SECTIONS.map((section) => (
              <DeckSection
                key={section}
                title={SECTION_LABELS[section]}
                cards={result[section] ?? null}
                isLoading={isTranslating && result[section] === undefined}
              />
            ))}
          </div>
        )}

        {/* Glossary viewer */}
        <GlossaryViewer refreshTrigger={glossaryRefreshTrigger} />
      </div>
    </main>
  );
}
