import { Role } from "@/types";

export const ROLES: Role[] = [
  {
    id: "new-engineer",
    emoji: "🆕",
    title: "New Engineer",
    description: "Just joined the team",
    tagline: "Get productive on day one",
    accentColor: "#3b82f6",
    borderColor: "border-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    id: "pr-reviewer",
    emoji: "👁️",
    title: "PR Reviewer",
    description: "Reviewing a pull request",
    tagline: "Enforce the right conventions",
    accentColor: "#8b5cf6",
    borderColor: "border-violet-500",
    bgColor: "bg-violet-500/10",
  },
  {
    id: "tech-lead",
    emoji: "🏗️",
    title: "Tech Lead",
    description: "Technical assessment",
    tagline: "Know what to worry about",
    accentColor: "#f59e0b",
    borderColor: "border-amber-500",
    bgColor: "bg-amber-500/10",
  },
  {
    id: "job-candidate",
    emoji: "🎙️",
    title: "Job Candidate",
    description: "Interview preparation",
    tagline: "Sound like you built it",
    accentColor: "#22c55e",
    borderColor: "border-green-500",
    bgColor: "bg-green-500/10",
  },
  {
    id: "stakeholder",
    emoji: "📦",
    title: "Stakeholder",
    description: "Business overview",
    tagline: "No code, just clarity",
    accentColor: "#ec4899",
    borderColor: "border-pink-500",
    bgColor: "bg-pink-500/10",
  },
];

export const getRoleById = (id: string): Role | undefined =>
  ROLES.find((r) => r.id === id);
