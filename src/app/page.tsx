"use client";

import { useState, useCallback } from "react";
import { RepoInput } from "@/components/features/RepoInput";
import { RoleSelector } from "@/components/features/RoleSelector";
import { AnalysisOutput } from "@/components/features/AnalysisOutput";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { useAnalyze } from "@/hooks/useAnalyze";
import type { RoleId } from "@/types";

export default function HomePage() {
  const [githubUrl, setGithubUrl] = useState("");
  const [selectedRole, setSelectedRole] = useState<RoleId | null>(null);
  const { isLoading, result, error, errorCode, analyze, reset } = useAnalyze();

  const handleUrlSubmit = useCallback(
    (url: string) => {
      setGithubUrl(url);
      if (selectedRole) analyze(url, selectedRole);
    },
    [selectedRole, analyze],
  );

  const handleRoleSelect = useCallback(
    (role: RoleId) => {
      setSelectedRole(role);
      if (result && githubUrl) {
        reset();
        analyze(githubUrl, role);
      } else if (githubUrl) {
        analyze(githubUrl, role);
      }
    },
    [githubUrl, result, analyze, reset],
  );

  const showOutput = isLoading || result;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6">
        {/* Header */}
        <header className="mb-14 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 text-xs font-semibold text-blue-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
            </span>
            Powered by Gemini 2.5 Flash
          </div>

          <h1 className="mb-3 text-5xl font-black tracking-tight text-white sm:text-6xl">
            Code<span className="text-blue-500">Mind</span>
          </h1>
          <p className="mx-auto max-w-md text-lg text-slate-400">
            Understand any GitHub repository in 30 seconds.
            <br />
            <span className="text-slate-500 text-base">
              Role-aware onboarding, powered by AI.
            </span>
          </p>
        </header>

        {/* Input */}
        <section className="mb-10">
          <RepoInput
            onSubmit={handleUrlSubmit}
            isLoading={isLoading}
            error={errorCode === "INVALID_URL" ? null : error}
          />
        </section>

        {/* Role selector */}
        <section className="mb-12">
          <RoleSelector
            selectedRole={selectedRole}
            onSelect={handleRoleSelect}
            disabled={isLoading}
          />
          {!selectedRole && !isLoading && (
            <p className="mt-3 text-center text-xs text-slate-600">
              Select a role first, then paste a GitHub URL — or paste a URL
              first, then select your role
            </p>
          )}
        </section>

        {/* Output */}
        {showOutput && (
          <section>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold uppercase tracking-widest text-slate-500">
                Analysis
              </h2>
              {result && (
                <button
                  onClick={() => {
                    reset();
                    setGithubUrl("");
                    setSelectedRole(null);
                  }}
                  className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
                >
                  ← New analysis
                </button>
              )}
            </div>
            {isLoading ? (
              <LoadingSkeleton />
            ) : result ? (
              <AnalysisOutput result={result} />
            ) : null}
          </section>
        )}
      </div>
    </div>
  );
}
