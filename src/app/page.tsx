"use client";

import { useState, useCallback } from "react";
import { RepoInput } from "@/components/features/RepoInput";
import { RoleSelector } from "@/components/features/RoleSelector";
import { AnalysisOutput } from "@/components/features/AnalysisOutput";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { useAnalyze } from "@/hooks/useAnalyze";
import { cn } from "@/lib/utils";
import type { RoleId } from "@/types";

export default function HomePage() {
  const [githubUrl, setGithubUrl] = useState("");
  const [selectedRole, setSelectedRole] = useState<RoleId | null>(null);
  const { isLoading, result, error, errorCode, analyze, reset } = useAnalyze();

  const handleUrlSubmit = useCallback(
    (url: string) => {
      setGithubUrl(url);
      if (selectedRole) {
        analyze(url, selectedRole);
      }
    },
    [selectedRole, analyze],
  );

  const handleRoleSelect = useCallback(
    (role: RoleId) => {
      setSelectedRole(role);
      if (githubUrl) {
        if (result) reset();
        analyze(githubUrl, role);
      }
    },
    [githubUrl, result, analyze, reset],
  );

  const showOutput = isLoading || result;

  return (
    <div className="relative min-h-screen selection:bg-blue-500/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 -z-10 bg-[#030711] pointer-events-none">
        <div className="absolute inset-0 bg-grid opacity-[0.15]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030711] via-transparent to-[#030711]/50" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-[1000px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:py-20">
        {/* Header/Hero */}
        <header className={cn(
          "transition-all duration-700 ease-in-out text-center",
          showOutput ? "mb-10 scale-95 opacity-80" : "mb-20 py-10"
        )}>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/5 px-4 py-1.5 text-xs font-semibold text-blue-400 backdrop-blur-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
            </span>
            Gemini 2.5 Flash Powered
          </div>

          <h1 className="mb-6 text-6xl font-black tracking-tight text-white sm:text-7xl lg:text-8xl">
            Code<span className="bg-gradient-to-r from-blue-400 via-blue-600 to-indigo-500 bg-clip-text text-transparent">Mind</span>
          </h1>
          <p className="mx-auto max-w-2xl text-xl text-slate-400 sm:text-2xl leading-relaxed">
            Instant repository intelligence.
            <span className="block text-slate-500 text-lg mt-2 font-medium">
              Tailored insights for your specific role.
            </span>
          </p>
        </header>

        {/* Action Center */}
        <div className={cn(
          "mx-auto transition-all duration-500 ease-in-out",
          showOutput ? "max-w-4xl" : "max-w-3xl"
        )}>
          {/* Input Section */}
          <section className="mb-12 relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 pointer-events-none" />
            <RepoInput
              value={githubUrl}
              onSubmit={handleUrlSubmit}
              onChange={setGithubUrl}
              isLoading={isLoading}
              error={errorCode === "INVALID_URL" ? null : error}
            />
          </section>

          {/* Role Selector Section */}
          {!showOutput && (
            <section className="mb-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
              <RoleSelector
                selectedRole={selectedRole}
                onSelect={handleRoleSelect}
                disabled={isLoading}
              />
              <div className="mt-8 flex justify-center">
                 <div className="h-px w-24 bg-gradient-to-r from-transparent via-slate-700 to-transparent" />
              </div>
              {!selectedRole && !isLoading && (
                <p className="mt-6 text-center text-sm text-slate-500 font-medium">
                  Select your perspective to begin the analysis
                </p>
              )}
            </section>
          )}

          {/* Output Section */}
          {showOutput && (
            <section className="animate-in fade-in slide-in-from-bottom-8 duration-1000 fill-mode-both">
              <div className="mb-8 flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]" />
                  <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-400">
                    Repository Intelligence
                  </h2>
                </div>
                {result && (
                  <button
                    onClick={() => {
                      reset();
                      setGithubUrl("");
                      setSelectedRole(null);
                    }}
                    className="group flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-white transition-all"
                  >
                    <span className="inline-block transition-transform group-hover:-translate-x-1">←</span>
                    New Analysis
                  </button>
                )}
              </div>
              
              <div className="relative">
                {isLoading ? (
                  <LoadingSkeleton />
                ) : result ? (
                  <AnalysisOutput result={result} />
                ) : null}
              </div>
            </section>
          )}
        </div>
      </div>
      
      {/* Subtle Footer */}
      <footer className="py-12 text-center">
        <div className="flex justify-center gap-6 grayscale opacity-30 hover:grayscale-0 hover:opacity-100 transition-all duration-500">
          {/* Could add logos here */}
        </div>
      </footer>
    </div>
  );
}
