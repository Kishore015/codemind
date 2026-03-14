import {
  GITHUB_API_BASE,
  GITHUB_RAW_BASE,
  MAX_FILE_CHARS,
  MAX_FILES_TO_FETCH,
  MAX_TREE_FILES,
  MAX_CONTEXT_CHARS,
  PRIORITY_FILENAMES,
  PRIORITY_ENTRY_POINTS,
  SKIP_EXTENSIONS,
  SKIP_DIRECTORIES,
} from "@/config/constants";
import type { RepoMeta, FileTree, FileContents, RepoContext } from "@/types";

// ── URL Parser ─────────────────────────────────────────────────────────────

export function parseGithubUrl(
  url: string,
): { owner: string; repo: string } | null {
  const cleaned = url
    .trim()
    .replace(/\/$/, "")
    .replace(/\.git$/, "");
  const patterns = [
    /^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/?\s]+)/,
    /^github\.com\/([^/]+)\/([^/?\s]+)/,
    /^([^/]+)\/([^/?\s]+)$/,
  ];
  for (const pattern of patterns) {
    const match = cleaned.match(pattern);
    if (match) return { owner: match[1], repo: match[2] };
  }
  return null;
}

// ── GitHub Fetch Helper ────────────────────────────────────────────────────

async function ghFetch<T>(path: string): Promise<T> {
  const url = `${GITHUB_API_BASE}${path}`;
  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "CodeMind-App/1.0",
  };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { headers, next: { revalidate: 0 } });

  if (res.status === 404)
    throw new GithubError(
      "REPO_NOT_FOUND",
      "Repository not found or is private",
    );
  if (res.status === 403) {
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0")
      throw new GithubError(
        "RATE_LIMITED",
        "GitHub API rate limit reached. Try again in 60 seconds.",
      );
    throw new GithubError(
      "REPO_PRIVATE",
      "Repository is private or access denied",
    );
  }
  if (res.status === 422)
    throw new GithubError(
      "REPO_TOO_LARGE",
      "Repository is too large to process",
    );
  if (!res.ok)
    throw new GithubError("UNKNOWN", `GitHub API error: ${res.status}`);

  return res.json() as Promise<T>;
}

export class GithubError extends Error {
  constructor(
    public code: string,
    message: string,
  ) {
    super(message);
    this.name = "GithubError";
  }
}

// ── Repo Metadata ──────────────────────────────────────────────────────────

export async function fetchRepoMeta(
  owner: string,
  repo: string,
): Promise<RepoMeta> {
  const data = await ghFetch<Record<string, unknown>>(
    `/repos/${owner}/${repo}`,
  );

  if (data.private === true) {
    throw new GithubError(
      "REPO_PRIVATE",
      "This repository is private. CodeMind only supports public repositories.",
    );
  }

  const sizeKB = (data.size as number) || 0;
  if (sizeKB > 100_000) {
    throw new GithubError(
      "REPO_TOO_LARGE",
      `Repository is ${Math.round(sizeKB / 1024)}MB — too large to analyze. Try a smaller repo.`,
    );
  }

  return {
    owner,
    repo,
    fullName: data.full_name as string,
    description: (data.description as string) || null,
    stars: (data.stargazers_count as number) || 0,
    forks: (data.forks_count as number) || 0,
    language: (data.language as string) || null,
    topics: (data.topics as string[]) || [],
    size: sizeKB,
    defaultBranch: (data.default_branch as string) || "main",
    license: (data.license as { name: string } | null)?.name || null,
    isPrivate: data.private as boolean,
    createdAt: data.created_at as string,
    updatedAt: data.updated_at as string,
  };
}

// ── File Tree ──────────────────────────────────────────────────────────────

interface GithubTreeItem {
  path: string;
  type: string;
  size?: number;
}

export async function fetchFileTree(
  owner: string,
  repo: string,
  branch: string,
): Promise<FileTree> {
  const data = await ghFetch<{ tree: GithubTreeItem[]; truncated: boolean }>(
    `/repos/${owner}/${repo}/git/trees/${branch}?recursive=1`,
  );

  const filtered = (data.tree || [])
    .filter((item) => {
      if (item.type !== "blob") return false;
      const parts = item.path.split("/");
      if (parts.some((p) => SKIP_DIRECTORIES.has(p))) return false;
      const ext = "." + item.path.split(".").pop()!.toLowerCase();
      if (SKIP_EXTENSIONS.has(ext)) return false;
      return true;
    })
    .map((item) => item.path)
    .slice(0, MAX_TREE_FILES);

  return {
    paths: filtered,
    totalFiles: data.tree?.length || 0,
    truncated: data.truncated || filtered.length === MAX_TREE_FILES,
  };
}

// ── File Content Fetcher ───────────────────────────────────────────────────

async function fetchRawFile(
  owner: string,
  repo: string,
  branch: string,
  path: string,
): Promise<string | null> {
  try {
    const url = `${GITHUB_RAW_BASE}/${owner}/${repo}/${branch}/${path}`;
    const res = await fetch(url, {
      headers: { "User-Agent": "CodeMind-App/1.0" },
      next: { revalidate: 0 },
    });
    if (!res.ok) return null;
    const text = await res.text();
    if (text.length > MAX_FILE_CHARS) {
      return (
        text.slice(0, MAX_FILE_CHARS) +
        "\n\n... [file truncated — showing first 2500 chars]"
      );
    }
    return text;
  } catch {
    return null;
  }
}

function selectFilesToFetch(paths: string[]): string[] {
  const selected: string[] = [];
  const pathSet = new Set(paths);

  // 1. Priority filenames (README, package.json, etc.)
  for (const name of PRIORITY_FILENAMES) {
    if (pathSet.has(name) && selected.length < MAX_FILES_TO_FETCH) {
      selected.push(name);
    }
  }

  // 2. Priority entry points
  for (const ep of PRIORITY_ENTRY_POINTS) {
    if (
      pathSet.has(ep) &&
      !selected.includes(ep) &&
      selected.length < MAX_FILES_TO_FETCH
    ) {
      selected.push(ep);
    }
  }

  // 3. Fill remaining slots with src/ files
  if (selected.length < MAX_FILES_TO_FETCH) {
    const srcFiles = paths.filter(
      (p) =>
        (p.startsWith("src/") ||
          p.startsWith("app/") ||
          p.startsWith("lib/")) &&
        !selected.includes(p) &&
        !p.endsWith(".test.ts") &&
        !p.endsWith(".spec.ts"),
    );
    for (const f of srcFiles) {
      if (selected.length >= MAX_FILES_TO_FETCH) break;
      selected.push(f);
    }
  }

  return selected;
}

export async function fetchKeyFiles(
  owner: string,
  repo: string,
  branch: string,
  tree: FileTree,
): Promise<FileContents> {
  const toFetch = selectFilesToFetch(tree.paths);
  const results: FileContents = {};

  await Promise.allSettled(
    toFetch.map(async (path) => {
      const content = await fetchRawFile(owner, repo, branch, path);
      if (content) results[path] = content;
    }),
  );

  return results;
}

// ── Context Assembler ──────────────────────────────────────────────────────

export function assembleContext(
  meta: RepoMeta,
  tree: FileTree,
  files: FileContents,
): string {
  const sections: string[] = [];

  sections.push(`## REPOSITORY METADATA
Name: ${meta.fullName}
Description: ${meta.description || "No description provided"}
Primary Language: ${meta.language || "Unknown"}
Stars: ${meta.stars.toLocaleString()} | Forks: ${meta.forks.toLocaleString()}
Size: ${meta.size > 1024 ? `${Math.round(meta.size / 1024)}MB` : `${meta.size}KB`}
License: ${meta.license || "No license"}
Topics: ${meta.topics.join(", ") || "None"}
Default Branch: ${meta.defaultBranch}
Created: ${meta.createdAt} | Last updated: ${meta.updatedAt}`);

  sections.push(`## FILE STRUCTURE (${tree.paths.length} files${tree.truncated ? ", truncated" : ""})
${tree.paths.join("\n")}`);

  const fileEntries = Object.entries(files);
  if (fileEntries.length > 0) {
    const fileSection = fileEntries
      .map(([path, content]) => `### FILE: ${path}\n\`\`\`\n${content}\n\`\`\``)
      .join("\n\n");
    sections.push(`## KEY FILE CONTENTS\n${fileSection}`);
  }

  const raw = sections.join("\n\n---\n\n");
  if (raw.length > MAX_CONTEXT_CHARS) {
    return (
      raw.slice(0, MAX_CONTEXT_CHARS) +
      "\n\n... [context truncated to fit token budget]"
    );
  }
  return raw;
}

// ── Main Export ────────────────────────────────────────────────────────────

export async function buildRepoContext(
  owner: string,
  repo: string,
): Promise<RepoContext> {
  const [meta, tree] = await Promise.all([
    fetchRepoMeta(owner, repo),
    fetchFileTree(owner, repo, "HEAD").catch(() =>
      fetchFileTree(owner, repo, "main").catch(() =>
        fetchFileTree(owner, repo, "master"),
      ),
    ),
  ]);

  const files = await fetchKeyFiles(owner, repo, meta.defaultBranch, tree);
  const rawContext = assembleContext(meta, tree, files);

  return {
    meta,
    tree,
    files,
    rawContext,
    tokenEstimate: Math.round(rawContext.length / 4),
  };
}
