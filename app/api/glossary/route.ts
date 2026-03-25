import { readGlossary, writeGlossary } from "@/lib/glossary";

export async function GET() {
  const glossary = readGlossary();
  return Response.json(glossary);
}

export async function DELETE() {
  writeGlossary({ cardNames: {}, archetypes: {}, keywords: {} });
  return Response.json({ success: true });
}
