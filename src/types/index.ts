export type RoleId =
  | "new-engineer"
  | "pr-reviewer"
  | "tech-lead"
  | "job-candidate"
  | "stakeholder";

export interface Role {
  id: RoleId;
  emoji: string;
  title: string;
  description: string;
  tagline: string;
  accentColor: string;
  borderColor: string;
  bgColor: string;
}

export interface RepoMeta {
  owner: string;
  repo: string;
  fullName: string;
  description: string | null;
  stars: number;
  forks: number;
  language: string | null;
  topics: string[];
  size: number; // KB
  defaultBranch: string;
  license: string | null;
  isPrivate: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FileTree {
  paths: string[];
  totalFiles: number;
  truncated: boolean;
}

export interface FileContents {
  [path: string]: string;
}

export interface RepoContext {
  meta: RepoMeta;
  tree: FileTree;
  files: FileContents;
  rawContext: string;
  tokenEstimate: number;
}

export interface OutputSection {
  title: string;
  emoji: string;
  content: string;
  priority: "high" | "medium" | "low";
}

export interface QuickFact {
  label: string;
  value: string;
  icon: string;
}

export interface AnalysisResult {
  role: RoleId;
  repoName: string;
  tagline: string;
  summary: string;
  quickFacts: QuickFact[];
  sections: OutputSection[];
  warningFlags: string[];
  generatedAt: string;
}

export interface AnalyzeRequest {
  githubUrl: string;
  role: RoleId;
}

export interface AnalyzeResponse {
  success: true;
  data: AnalysisResult;
}

export interface ErrorResponse {
  success: false;
  error: string;
  code:
    | "INVALID_URL"
    | "REPO_NOT_FOUND"
    | "REPO_PRIVATE"
    | "REPO_TOO_LARGE"
    | "RATE_LIMITED"
    | "AI_ERROR"
    | "UNKNOWN";
}

export type ApiResponse = AnalyzeResponse | ErrorResponse;
