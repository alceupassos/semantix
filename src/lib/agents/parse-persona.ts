import { readFileSync } from "fs";
import path from "path";
import { AGENT_SLUGS, type AgentProfile, type AgentSlug, type UsageExample } from "./types";
import { AGENT_VISUALS } from "./registry";

const CONTENT_DIR = path.join(process.cwd(), "content", "agents");

function section(raw: string, heading: string): string | null {
  // Grabs everything between a "## <heading>" line and the next "## " line,
  // or end of input ((?![\s\S]) — JS has no \Z) for the file's last section.
  const re = new RegExp(`^##\\s*${heading}[^\n]*\n([\\s\\S]*?)(?=^##\\s|(?![\\s\\S]))`, "m");
  const match = raw.match(re);
  return match ? match[1].trim() : null;
}

function parseIdentityAndTone(raw: string): { identity: string; tone: string } {
  const body = section(raw, "1\\. Identidade") ?? "";
  const toneMatch = body.match(/\*\*Tom:\*\*\s*([\s\S]+?)(?=\n\s*\n|$)/);
  const tone = toneMatch ? toneMatch[1].replace(/\s+/g, " ").trim() : "";
  const identity = body
    .replace(/\*\*Tom:\*\*[\s\S]*/, "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .join("\n\n");
  return { identity, tone };
}

function parseSpecialties(raw: string): string[] {
  const body = section(raw, "3\\. Especialidades operacionais") ?? "";
  return [...body.matchAll(/^###\s*3\.\d+\s+(.+)$/gm)].map((m) => m[1].trim());
}

function parseMentalModels(raw: string): string[] {
  const body = section(raw, "4\\. Modelos mentais operantes") ?? "";
  return [...body.matchAll(/^\d+\.\s+(.+)$/gm)].map((m) => m[1].trim());
}

function parseUsageExamples(raw: string): UsageExample[] {
  const body = section(raw, "6\\. Exemplos de uso") ?? "";
  const blocks = body.split(/^###\s*6\.\d+\s+/m).slice(1);
  const headings = [...body.matchAll(/^###\s*6\.\d+\s+(.+)$/gm)].map((m) => m[1].trim());
  return blocks.map((block, i) => {
    const question = block.match(/\*\*Pergunta:\*\*\s*"?([\s\S]+?)"?\s*(?=\n\*\*O que esperar)/)?.[1] ?? "";
    const expected = block.match(/\*\*O que esperar:\*\*\s*([\s\S]+?)(?=\n###|\n---|$)/)?.[1] ?? "";
    return {
      situation: headings[i] ?? "",
      question: question.replace(/\s+/g, " ").trim(),
      expected: expected.replace(/\s+/g, " ").trim(),
    };
  });
}

function parseNameAndTitle(raw: string): { name: string; title: string } {
  // Second "# " heading in the file looks like "# NOVAE — AI Growth Partner"
  // or, for caio.md, "# C.A.I.O. — Chief Artificial Intelligence Officer".
  const headings = [...raw.matchAll(/^#\s+(.+)$/gm)].map((m) => m[1].trim());
  const titled = headings.find((h) => h.includes("—")) ?? headings[1] ?? headings[0] ?? "";
  const [name, ...rest] = titled.split("—").map((s) => s.trim());
  return { name: name || titled, title: rest.join("—").trim() };
}

function parseOne(slug: AgentSlug): AgentProfile {
  const raw = readFileSync(path.join(CONTENT_DIR, `${slug}.md`), "utf8");
  const { name, title } = parseNameAndTitle(raw);
  const { identity, tone } = parseIdentityAndTone(raw);
  const visuals = AGENT_VISUALS[slug];
  return {
    slug,
    name,
    title,
    identity,
    tone,
    specialties: parseSpecialties(raw),
    mentalModels: parseMentalModels(raw),
    usageExamples: parseUsageExamples(raw),
    isOrchestrator: slug === "caio",
    avatarSrc: visuals.avatarSrc,
    raw,
  };
}

let cache: Record<AgentSlug, AgentProfile> | null = null;

/**
 * Parsed once per server process and cached in memory — these files are
 * expected to be tuned occasionally by hand, so a full Next.js rebuild for
 * every wording tweak would be unnecessary friction. Restart the process to
 * pick up edits.
 */
export function getAllAgentProfiles(): Record<AgentSlug, AgentProfile> {
  if (!cache) {
    cache = Object.fromEntries(AGENT_SLUGS.map((slug) => [slug, parseOne(slug)])) as Record<
      AgentSlug,
      AgentProfile
    >;
  }
  return cache;
}

export function getAgentProfile(slug: AgentSlug): AgentProfile {
  return getAllAgentProfiles()[slug];
}
