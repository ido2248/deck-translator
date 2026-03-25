"use client";

import { useEffect, useState } from "react";
import type { Glossary } from "@/types";

interface Props {
  refreshTrigger: number;
}

function GlossaryTable({
  title,
  entries,
}: {
  title: string;
  entries: Record<string, string>;
}) {
  const rows = Object.entries(entries);
  if (rows.length === 0) return null;

  return (
    <div className="flex flex-col gap-1">
      <h4 className="text-sm font-semibold text-gray-600 uppercase tracking-wide">{title}</h4>
      <div className="rounded border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-3 py-2 text-left font-medium text-gray-500">English</th>
              <th className="px-3 py-2 text-right font-medium text-gray-500" dir="rtl">
                עברית
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([en, he]) => (
              <tr key={en} className="border-t border-gray-100">
                <td className="px-3 py-2 text-gray-700">{en}</td>
                <td className="px-3 py-2 text-gray-700 text-right" dir="rtl">
                  {he}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function GlossaryViewer({ refreshTrigger }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [glossary, setGlossary] = useState<Glossary | null>(null);
  const [isResetting, setIsResetting] = useState(false);

  async function fetchGlossary() {
    try {
      const res = await fetch("/api/glossary");
      const data = await res.json();
      setGlossary(data);
    } catch {
      // silently fail
    }
  }

  useEffect(() => {
    if (isOpen) fetchGlossary();
  }, [isOpen, refreshTrigger]);

  async function handleReset() {
    setIsResetting(true);
    try {
      await fetch("/api/glossary", { method: "DELETE" });
      await fetchGlossary();
    } finally {
      setIsResetting(false);
    }
  }

  const hasEntries =
    glossary &&
    (Object.keys(glossary.cardNames).length > 0 ||
      Object.keys(glossary.archetypes).length > 0 ||
      Object.keys(glossary.keywords).length > 0);

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm overflow-hidden">
      <button
        onClick={() => setIsOpen((o) => !o)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-gray-50 transition-colors"
      >
        <span className="font-semibold text-gray-800">Glossary</span>
        <span className="text-gray-400 text-lg">{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="px-5 pb-5 flex flex-col gap-4 border-t border-gray-100">
          <div className="flex justify-end pt-3">
            <button
              onClick={handleReset}
              disabled={isResetting}
              className="text-sm text-red-500 hover:text-red-700 disabled:opacity-50 transition-colors"
            >
              {isResetting ? "Resetting…" : "Reset glossary"}
            </button>
          </div>

          {!glossary ? (
            <p className="text-sm text-gray-400">Loading…</p>
          ) : !hasEntries ? (
            <p className="text-sm text-gray-400">
              Glossary is empty. Translate a deck to populate it.
            </p>
          ) : (
            <>
              <GlossaryTable title="Card Names" entries={glossary.cardNames} />
              <GlossaryTable title="Archetypes" entries={glossary.archetypes} />
              <GlossaryTable title="Keywords" entries={glossary.keywords} />
            </>
          )}
        </div>
      )}
    </div>
  );
}
