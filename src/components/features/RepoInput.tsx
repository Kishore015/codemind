"use client";

import { useState, FormEvent } from "react";
import { Search, Github, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEMO_REPOS } from "@/config/constants";
import { parseGithubUrl } from "@/lib/github";

interface RepoInputProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function RepoInput({ onSubmit, isLoading, error }: RepoInputProps) {
  const [url, setUrl] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = url.trim();

    if (!trimmed) {
      setValidationError("Please enter a GitHub repository URL");
      return;
    }

    const parsed = parseGithubUrl(trimmed);
    if (!parsed) {
      setValidationError(
        "Invalid GitHub URL. Try: https://github.com/owner/repo",
      );
      return;
    }

    setValidationError(null);
    onSubmit(trimmed);
  };

  const displayError = validationError || error;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="relative">
          <Github className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
          <input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setValidationError(null);
            }}
            placeholder="https://github.com/owner/repo"
            disabled={isLoading}
            className={cn(
              "w-full rounded-xl border bg-slate-900 py-4 pl-12 pr-36 text-slate-100",
              "placeholder:text-slate-500 focus:outline-none focus:ring-2",
              "disabled:opacity-50 disabled:cursor-not-allowed transition-all",
              displayError
                ? "border-red-500 focus:ring-red-500/40"
                : "border-slate-700 focus:ring-blue-500/40 hover:border-slate-600",
            )}
          />
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className={cn(
              "absolute right-2 top-1/2 -translate-y-1/2",
              "flex items-center gap-2 rounded-lg px-4 py-2.5",
              "bg-blue-600 hover:bg-blue-500 active:bg-blue-700",
              "text-white text-sm font-semibold transition-all",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "focus:outline-none focus:ring-2 focus:ring-blue-500/40",
            )}
          >
            {isLoading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span>Analyzing</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span>Analyze</span>
              </>
            )}
          </button>
        </div>

        {displayError && (
          <div className="flex items-center gap-2 text-sm text-red-400">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span>{displayError}</span>
          </div>
        )}
      </form>

      {/* Demo repos */}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-500">Try:</span>
        {DEMO_REPOS.slice(0, 4).map((repo) => (
          <button
            key={repo}
            onClick={() => {
              setUrl(`https://github.com/${repo}`);
              setValidationError(null);
            }}
            disabled={isLoading}
            className="rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-1 text-xs text-slate-400 transition-colors hover:border-slate-500 hover:text-slate-300 disabled:opacity-40"
          >
            {repo}
          </button>
        ))}
      </div>
    </div>
  );
}
