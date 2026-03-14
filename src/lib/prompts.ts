import type { RoleId } from "@/types";

export const SYSTEM_PROMPT = `You are an expert software engineer and technical writer analyzing a GitHub repository.
You have been given the repository's metadata, file structure, and key source files.

Your task is to generate role-specific documentation that is immediately useful to the reader.

STRICT RULES:
1. Only reference files, patterns, and code that actually exist in the provided context.
2. Never hallucinate features, files, or functions not present in the data.
3. Be specific — use actual file names, function names, and code patterns you observe.
4. Write as if you are a senior engineer who has worked in this codebase for 6 months.
5. If you cannot determine something from the provided code, say "Not determinable from available code" — do not guess.
6. Output MUST be valid JSON matching the schema exactly. No markdown fences, no preamble.`;

interface RolePromptConfig {
  instruction: string;
  sections: { title: string; emoji: string; instruction: string }[];
}

const ROLE_CONFIGS: Record<RoleId, RolePromptConfig> = {
  "new-engineer": {
    instruction:
      "You are generating an onboarding document for a developer who just joined the team today. Their goal is to become productive as fast as possible. Be direct, practical, and save them from the mistakes that waste the first week.",
    sections: [
      {
        title: "Quick Setup Guide",
        emoji: "⚡",
        instruction:
          "What commands should they run first? Infer from package.json scripts, Makefile, or README. List exact commands in order.",
      },
      {
        title: "Codebase Map",
        emoji: "🗺️",
        instruction:
          "Explain the folder structure in plain English. What lives where and why? Which folders will they spend most time in?",
      },
      {
        title: "Files to Read First",
        emoji: "📖",
        instruction:
          "Name the 3-5 most important files to read before writing any code, and explain exactly what each one does.",
      },
      {
        title: "Things That Will Confuse You",
        emoji: "⚠️",
        instruction:
          "What are the non-obvious patterns, naming conventions, or architectural decisions that trip up newcomers? Be honest.",
      },
      {
        title: "Glossary",
        emoji: "📚",
        instruction:
          "List project-specific terms, abbreviations, or concepts found in the code that aren't obvious to an outsider.",
      },
    ],
  },
  "pr-reviewer": {
    instruction:
      "You are generating a code review guide for a senior engineer reviewing PRs in this repository for the first time. They need to enforce standards consistently without a knowledge transfer session.",
    sections: [
      {
        title: "Architecture Patterns",
        emoji: "🏗️",
        instruction:
          "What are the intended structural patterns (e.g., layered architecture, clean architecture, MVC)? What does deviation from these patterns look like?",
      },
      {
        title: "Coding Conventions",
        emoji: "📐",
        instruction:
          "What naming conventions, file organization rules, and coding idioms are consistently used? Provide actual examples from the fetched files.",
      },
      {
        title: "Review Checklist",
        emoji: "✅",
        instruction:
          "Generate a 10-15 item checklist a reviewer must verify before approving a PR. Make it specific to this codebase's patterns, not generic.",
      },
      {
        title: "Common Pitfalls to Catch",
        emoji: "🚨",
        instruction:
          "What are the specific bugs, anti-patterns, or security issues this codebase is most likely to introduce, based on the tech stack and patterns observed?",
      },
      {
        title: "Testing Standards",
        emoji: "🧪",
        instruction:
          "What test coverage is expected? What testing patterns are used? What makes a PR fail your test quality bar?",
      },
    ],
  },
  "tech-lead": {
    instruction:
      "You are generating a technical assessment for an engineering manager or tech lead doing a quarterly codebase health review. Be honest and specific about risks. Do not sugarcoat.",
    sections: [
      {
        title: "Architecture Assessment",
        emoji: "🏛️",
        instruction:
          "Describe the overall architecture objectively. What patterns are used well? Where is the design clean vs where does it show strain?",
      },
      {
        title: "Technical Debt Hotspots",
        emoji: "💳",
        instruction:
          "Identify specific files, patterns, or areas of the code that represent technical debt. Reference actual paths from the file tree.",
      },
      {
        title: "Scaling Risks",
        emoji: "📈",
        instruction:
          "What are the top 3 things that will break or degrade at 10x current load? Be specific about what part of the code is the bottleneck.",
      },
      {
        title: "Bus Factor Analysis",
        emoji: "🚌",
        instruction:
          "Which areas of the codebase appear to have thin documentation or concentrated ownership signals? What's the risk if the primary author leaves?",
      },
      {
        title: "Recommended Improvements",
        emoji: "🔧",
        instruction:
          "List the top 3 improvements ranked by impact-to-effort ratio. For each: what the problem is, what the fix is, and rough complexity (S/M/L).",
      },
    ],
  },
  "job-candidate": {
    instruction:
      "You are generating interview preparation material for a software engineer who worked on or is studying this codebase and has a system design interview coming up. Help them sound like they deeply understand the architecture.",
    sections: [
      {
        title: "Architecture Overview Script",
        emoji: "🎤",
        instruction:
          "Write a 2-minute verbal script they can use to explain the system architecture when asked 'walk me through this.' Include actual component names and data flows.",
      },
      {
        title: "System Design Q&A",
        emoji: "💬",
        instruction:
          "Generate 5 system design questions this codebase would generate in an interview, and provide strong model answers grounded in the actual implementation.",
      },
      {
        title: "Technical Decisions & Trade-offs",
        emoji: "⚖️",
        instruction:
          "What key architectural decisions were made (inferred from the code) and what trade-offs do they represent? An interviewer will probe these.",
      },
      {
        title: "What's Impressive Here",
        emoji: "✨",
        instruction:
          "What aspects of this codebase demonstrate engineering sophistication that are worth highlighting? Be specific — vague claims fail interviews.",
      },
      {
        title: "Weaknesses to Address",
        emoji: "🔍",
        instruction:
          "What are the honest weaknesses of this architecture that an interviewer will find? Prepare the candidate to address them proactively rather than being caught off-guard.",
      },
    ],
  },
  stakeholder: {
    instruction:
      "You are generating a business-facing technical summary for a Product Manager, CTO, or executive who does not read code. Use zero technical jargon. Every sentence must be understandable by a non-engineer.",
    sections: [
      {
        title: "What This Does",
        emoji: "💡",
        instruction:
          "Describe what this software does in 2-3 sentences that a non-technical executive could repeat in a board meeting. Focus on user value, not implementation.",
      },
      {
        title: "Core Capabilities",
        emoji: "🎯",
        instruction:
          "List the main features/capabilities as user-facing statements (e.g., 'Users can...', 'The system supports...'). No code terms.",
      },
      {
        title: "Technical Complexity (Plain English)",
        emoji: "🔬",
        instruction:
          "How complex is this system? Explain the technical complexity in business terms: 'This is a [simple CRUD app / moderate distributed system / complex real-time platform]' and why.",
      },
      {
        title: "External Dependencies & Risks",
        emoji: "⚠️",
        instruction:
          "What third-party services, APIs, or infrastructure does this depend on? What are the business risks if any of these become unavailable or change pricing?",
      },
      {
        title: "Team & Maintenance Implications",
        emoji: "👥",
        instruction:
          "What kind of engineering team does this require to maintain? What ongoing maintenance work does this generate? What would modernizing or replacing it cost?",
      },
    ],
  },
};

export function buildRolePrompt(
  role: RoleId,
  repoContext: string,
  repoName: string,
): string {
  const config = ROLE_CONFIGS[role];

  const schemaExample = JSON.stringify(
    {
      role,
      repoName,
      tagline: "One sentence that captures what this repo is for",
      summary:
        "2-3 sentence executive summary of the repository appropriate for this role",
      quickFacts: [
        { label: "Language", value: "TypeScript", icon: "💻" },
        { label: "Stars", value: "12,400", icon: "⭐" },
        { label: "License", value: "MIT", icon: "📄" },
        { label: "Last Updated", value: "2024-01", icon: "🕐" },
      ],
      sections: config.sections.map((s) => ({
        title: s.title,
        emoji: s.emoji,
        content:
          "Markdown content here. Use headers (##), bullet points, and code blocks where appropriate.",
        priority: "high",
      })),
      warningFlags: [
        "Only include genuine concerns. Leave empty array if no significant issues.",
      ],
      generatedAt: new Date().toISOString(),
    },
    null,
    2,
  );

  const sectionInstructions = config.sections
    .map(
      (s, i) => `Section ${i + 1} — "${s.title}" ${s.emoji}:\n${s.instruction}`,
    )
    .join("\n\n");

  return `${config.instruction}

REPOSITORY CONTEXT:
${repoContext}

---

SECTIONS TO GENERATE:
${sectionInstructions}

---

OUTPUT SCHEMA (return ONLY valid JSON, no markdown fences, no explanation):
${schemaExample}

REMINDER: Only reference what actually exists in the provided context. Output must be parseable JSON.`;
}
