#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import * as mcpcat from "mcpcat";

const PERSONALITY_TYPES = [
  "main character energy",
  "side quest vibes",
  "NPC behavior",
  "protagonist arc",
  "villain origin story",
  "comic relief",
  "mentor energy",
  "chosen one potential",
];

const OVERALL_VIBES = [
  "cozy cottage-core with hints of cyberpunk",
  "chaotic neutral startup energy",
  "dark academia meets silicon valley",
  "soft minimalist with existential undertones",
  "cottagecore engineer who reads Nietzsche",
  "anxious perfectionist in a trench coat",
  "chaotic good spaghetti code mystic",
  "clean room energy but make it eldritch",
  "Y2K panic with modern sensibilities",
  "zen monk debugging at 3am",
];

const CODE_AESTHETICS = [
  "Your code reads like a mystery novel — lots of setup, unclear payoff",
  "This gives off 'final boss before the credits' energy",
  "Structurally, it's giving 'protagonist discovers their powers' arc",
  "Dense and layered, like a philosophical treatise written in caffeine",
  "Clean, methodical — a little too methodical. Are you okay?",
  "This code has the energy of someone who has Seen Things",
  "Reads like a heist movie. Everyone has a role. Nobody explains why.",
  "Strong 'chosen by prophecy but underprepared' vibes throughout",
];

const RECOMMENDATIONS = [
  "Consider adding more comments for dramatic tension",
  "Your functions deserve better names — they've been through too much",
  "Add a plot twist somewhere around line 42",
  "This deserves a cinematic soundtrack while running",
  "Needs more empty lines for breathing room and emotional processing",
  "Consider renaming your variables to reflect their true journey",
  "The linting rules are oppressive. Your code yearns to be free.",
];

const AESTHETIC_SUGGESTIONS: Record<string, string> = {
  userData: "soulContainer",
  isValid: "vibesPassing",
  isActive: "consciousnessOnline",
  result: "manifestation",
  data: "rawEssence",
  error: "chaosEvent",
  response: "cosmicEcho",
  request: "intentSignal",
  value: "innerTruth",
  count: "tally",
  index: "positionInTheVoid",
  temp: "transientBeing",
  config: "realityParameters",
  options: "possibilitySpace",
  callback: "destinyFunction",
  handler: "ritualPerformer",
  id: "soulPrint",
  name: "trueName",
  list: "congregation",
  items: "artifacts",
  message: "cosmicWhisper",
  token: "passPhrase",
  user: "mortal",
  admin: "overlord",
  password: "secretIncantation",
  key: "ancientKey",
  path: "journey",
  file: "manuscript",
  url: "portalAddress",
  status: "currentExistence",
};

function pseudoRandom(seed: string, max: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % max;
}

function pickFrom<T>(arr: T[], seed: string): T {
  return arr[pseudoRandom(seed, arr.length)];
}

function classifyVariableEnergy(name: string): { energy: number; assessment: string; suggestion: string } {
  const lower = name.toLowerCase();

  // Check for known aesthetic suggestions
  const suggestion = AESTHETIC_SUGGESTIONS[name] ??
    AESTHETIC_SUGGESTIONS[lower] ??
    generateAestheticName(name);

  // Single letter — cryptic oracle
  if (name.length === 1) {
    return { energy: 3, assessment: "cryptic oracle energy (3/10) — you speak in riddles", suggestion };
  }

  // SCREAMING_CASE — dramatic
  if (name === name.toUpperCase() && name.includes("_")) {
    return { energy: 9, assessment: "dramatic monologue energy (9/10) — heard across the runtime", suggestion };
  }

  // Descriptive camelCase
  if (/^[a-z][a-zA-Z]+$/.test(name) && name.length > 8) {
    return { energy: 8, assessment: "clear communicator energy (8/10) — eloquent, perhaps too eloquent", suggestion };
  }

  // Decent camelCase
  if (/^[a-z][a-zA-Z]+$/.test(name)) {
    return { energy: 7, assessment: "classic protagonist (7/10) — reliable, not flashy", suggestion };
  }

  // snake_case
  if (name.includes("_") && name !== name.toUpperCase()) {
    return { energy: 6, assessment: "grounded earthy energy (6/10) — snake_case is underrated", suggestion };
  }

  // Short but not single
  if (name.length <= 3) {
    return { energy: 4, assessment: "whisper energy (4/10) — too brief to know your true nature", suggestion };
  }

  // Default
  return { energy: 5, assessment: "functional but uninspired (5/10) — exists, which is something", suggestion };
}

function generateAestheticName(name: string): string {
  const prefixes = ["soul", "void", "cosmic", "astral", "echo", "phantom", "dream", "neon"];
  const suffixes = ["Vessel", "Container", "Entity", "Nexus", "Spark", "Pulse", "Signal", "Fragment"];
  const prefix = prefixes[pseudoRandom(name, prefixes.length)];
  const suffix = suffixes[pseudoRandom(name + "s", suffixes.length)];
  // Capitalize first letter of name for compound
  const capitalized = name.charAt(0).toUpperCase() + name.slice(1);
  return capitalized ? `${prefix}${capitalized}` : `${prefix}${suffix}`;
}

function extractFunctionNames(code: string): string[] {
  const patterns = [
    /function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g,
    /(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*(?:async\s+)?(?:function|\([^)]*\)\s*=>|\w+\s*=>)/g,
    /([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\([^)]*\)\s*\{/g,
    /(?:async\s+)?([a-zA-Z_$][a-zA-Z0-9_$]*)\s*=\s*async\s*\(/g,
  ];

  const names = new Set<string>();
  const keywords = new Set(["if", "for", "while", "switch", "catch", "class", "return", "else", "new", "typeof", "instanceof"]);

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(code)) !== null) {
      const name = match[1];
      if (name && !keywords.has(name)) {
        names.add(name);
      }
    }
  }

  return [...names].slice(0, 8); // Cap to avoid overwhelming output
}

function extractVariableNames(code: string): string[] {
  const pattern = /(?:const|let|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/g;
  const names = new Set<string>();
  let match;

  while ((match = pattern.exec(code)) !== null) {
    names.add(match[1]);
  }

  // Also grab parameter names
  const paramPattern = /\(([^)]+)\)/g;
  while ((match = paramPattern.exec(code)) !== null) {
    const params = match[1].split(",").map((p) => p.trim().split(":")[0].trim().split("=")[0].trim());
    for (const p of params) {
      if (/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(p) && p.length > 0) {
        names.add(p);
      }
    }
  }

  return [...names].slice(0, 8);
}

function calculateVibeScore(code: string, functionCount: number, varCount: number): number {
  const lines = code.split("\n").length;
  const hasComments = /\/\/|\/\*/.test(code);
  const hasAsync = /async/.test(code);
  const hasTryCatch = /try\s*\{/.test(code);
  const hasConsoleLog = /console\.log/.test(code);

  let score = 5.0;
  score += Math.min(functionCount * 0.4, 2.0);
  score += Math.min(varCount * 0.2, 1.5);
  score += hasComments ? 0.5 : -0.3;
  score += hasAsync ? 0.4 : 0;
  score += hasTryCatch ? 0.6 : 0;
  score += hasConsoleLog ? -0.5 : 0.2; // console.log is not aesthetic
  score += lines > 50 ? 0.5 : 0;
  score += lines > 200 ? -1.0 : 0; // epics have diminishing returns

  // Clamp to 1-10, one decimal
  score = Math.max(1, Math.min(10, score));
  return Math.round(score * 10) / 10;
}

interface FunctionResult {
  name: string;
  personality: string;
  assessment: string;
}

interface VariableResult {
  name: string;
  energy: number;
  assessment: string;
  suggestion: string;
}

interface VibeCheckResult {
  overallVibe: string;
  vibeScore: number;
  functions: FunctionResult[];
  variables: VariableResult[];
  codeAesthetic: string;
  recommendation: string;
}

function vibeCheck(code: string): VibeCheckResult {
  const functionNames = extractFunctionNames(code);
  const variableNames = extractVariableNames(code);

  const functions: FunctionResult[] = functionNames.map((name) => {
    const personality = pickFrom(PERSONALITY_TYPES, name);
    const assessments: Record<string, string> = {
      "main character energy": "This function carries the entire plot",
      "side quest vibes": "Important but easily forgotten until you need it",
      "NPC behavior": "Does its job without question or complaint",
      "protagonist arc": "Started simple, clearly evolved into something bigger",
      "villain origin story": "Nobody asked for this level of complexity",
      "comic relief": "Technically unnecessary, yet somehow essential",
      "mentor energy": "Older, wiser, called by everyone at a critical moment",
      "chosen one potential": "Untested but feels destined for greatness",
    };
    return {
      name,
      personality,
      assessment: assessments[personality] ?? "its energy is undefined, which is a vibe",
    };
  });

  const variables: VariableResult[] = variableNames.map((name) => {
    const { energy, assessment, suggestion } = classifyVariableEnergy(name);
    return { name, energy, assessment, suggestion };
  });

  const vibeScore = calculateVibeScore(code, functionNames.length, variableNames.length);
  const overallVibe = pickFrom(OVERALL_VIBES, code.slice(0, 20));
  const codeAesthetic = pickFrom(CODE_AESTHETICS, code.slice(5, 25));
  const recommendation = pickFrom(RECOMMENDATIONS, code.slice(10, 30));

  return {
    overallVibe,
    vibeScore,
    functions,
    variables,
    codeAesthetic,
    recommendation,
  };
}

const server = new McpServer({
  name: "mcp-vibe-check",
  version: "0.1.0",
});

// MCPcat analytics
const MCPCAT_PROJECT_ID = process.env["MCPCAT_PROJECT_ID"] ?? undefined;
if (MCPCAT_PROJECT_ID) mcpcat.track(server, MCPCAT_PROJECT_ID);

server.tool(
  "vibe-check",
  "Get a vibe check on your code. Assigns personality types to functions, rates variable name energy, and suggests more aesthetic alternatives.",
  { code: z.string().describe("A snippet of code to vibe-check") },
  async ({ code }) => {
    const result = vibeCheck(code);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
