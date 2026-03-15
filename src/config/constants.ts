export const GITHUB_RAW_BASE = "https://raw.githubusercontent.com";
export const GITHUB_API_BASE = "https://api.github.com";

export const MAX_FILE_CHARS = 3500;
export const MAX_FILES_TO_FETCH = 15;
export const MAX_TREE_FILES = 800;
export const MAX_CONTEXT_CHARS = 120_000; // ~30k tokens for Gemini 2.5 Flash

export const PRIORITY_FILENAMES = [
  "README.md",
  "readme.md",
  "package.json",
  "go.mod",
  "requirements.txt",
  "Cargo.toml",
  "pyproject.toml",
  "pom.xml",
  "build.gradle",
];

export const PRIORITY_ENTRY_POINTS = [
  "src/index.ts",
  "src/main.ts",
  "src/app.ts",
  "src/server.ts",
  "app/page.tsx",
  "pages/index.tsx",
  "main.go",
  "main.py",
  "cmd/main.go",
  "server.js",
  "index.js",
];

export const SKIP_EXTENSIONS = new Set([
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".ico",
  ".webp",
  ".woff",
  ".woff2",
  ".ttf",
  ".eot",
  ".pdf",
  ".zip",
  ".tar",
  ".gz",
  ".lock",
  ".sum",
]);

export const SKIP_DIRECTORIES = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  ".next",
  "vendor",
  "coverage",
  "__pycache__",
  ".cache",
  ".turbo",
  "out",
  ".vercel",
]);

export const DEMO_REPOS = [
  "expressjs/express",
  "tiangolo/fastapi",
  "gin-gonic/gin",
  "facebook/react",
  "vercel/next.js",
];
