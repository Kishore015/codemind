"use client";

import { useState, FormEvent, useEffect } from "react";
import { Search, Github, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { DEMO_REPOS } from "@/config/constants";
import { parseGithubUrl } from "@/lib/github";

interface RepoInputProps {
  value: string;
  onSubmit: (url: string) => void;
  onChange: (url: string) => void;
  isLoading: boolean;
  error: string | null;
}

export function RepoInput({ value, onSubmit, onChange, isLoading, error }: RepoInputProps) {
  const [internalUrl, setInternalUrl] = useState(value);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Sync internal state with external value (e.g., for resets)
  useEffect(() => {
    setInternalUrl(value);
  }, [value]);

  const handleSubmit = (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = internalUrl.trim();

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

  const handleUrlChange = (newUrl: string) => {
    setInternalUrl(newUrl);
    setValidationError(null);
    onChange(newUrl);
  };

  const handleQuickTry = (repo: string) => {
    const fullUrl = `https://github.com/${repo}`;
    setInternalUrl(fullUrl);
    setValidationError(null);
    onChange(fullUrl);
    
    // Auto-submit if a role is already selected? 
    // We'll let the parent decide, but we trigger onSubmit here to make it feel instant
    onSubmit(fullUrl);
  };

  return (
    <div className="w-full relative z-10">
      <form onSubmit={handleSubmit} className="relative group">
        <div className={cn(
          "relative flex items-center transition-all duration-300",
          "rounded-2xl border bg-slate-900/50 backdrop-blur-xl p-1.5",
          displayError 
            ? "border-red-500/50 ring-4 ring-red-500/10" 
            : "border-slate-700/50 focus-within:border-blue-500/50 focus-within:ring-4 focus-within:ring-blue-500/10 hover:border-slate-600"
        )}>
          <div className="flex items-center pl-4 pointer-events-none">
            <Github className={cn(
              "h-5 w-5 transition-colors duration-300",
              displayError ? "text-red-400" : "text-slate-500 group-focus-within:text-blue-400"
            )} />
          </div>
          
          <input
            type="text"
            value={internalUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://github.com/owner/repo"
            disabled={isLoading}
            className={cn(
              "w-full bg-transparent py-3.5 px-4 text-slate-100 outline-none",
              "placeholder:text-slate-600 text-lg font-medium",
              "disabled:opacity-50 disabled:cursor-not-allowed"
            )}
          />
          
          <button
            type="submit"
            disabled={isLoading || !internalUrl.trim()}
            className={cn(
              "flex items-center gap-2 rounded-xl px-6 py-3",
              "bg-blue-600 text-white font-bold transition-all duration-300",
              "hover:bg-blue-500 hover:scale-[1.02] active:scale-[0.98]",
              "disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:scale-100",
              "shadow-lg shadow-blue-500/20"
            )}
          >
            {isLoading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                <span className="hidden sm:inline">Analyzing</span>
              </>
            ) : (
              <>
                <Search className="h-4 w-4" />
                <span className="hidden sm:inline">Analyze</span>
              </>
            )}
          </button>
        </div>

        {displayError && (
          <div className="absolute -bottom-7 left-2 flex items-center gap-2 text-sm text-red-400 animate-in fade-in slide-in-from-top-1">
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            <span className="font-medium">{displayError}</span>
          </div>
        )}
      </form>

      {/* Demo repos */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-600">Quick Try</span>
        {DEMO_REPOS.slice(0, 4).map((repo) => (
          <button
            key={repo}
            onClick={() => handleQuickTry(repo)}
            disabled={isLoading}
            className="rounded-full border border-slate-800 bg-slate-900/50 px-3.5 py-1.5 text-xs font-medium text-slate-400 transition-all hover:border-blue-500/30 hover:bg-blue-500/5 hover:text-blue-400 disabled:opacity-40"
          >
            {repo}
          </button>
        ))}
      </div>
    </div>
  );
}
