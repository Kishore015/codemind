"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, AlertTriangle, Search } from "lucide-react";
import type { AnalysisResult } from "@/types";
import { cn } from "@/lib/utils";

interface AnalysisOutputProps {
  result: AnalysisResult;
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-400 transition-colors hover:border-slate-500 hover:text-slate-300"
    >
      {copied ? (
        <Check className="h-3 w-3 text-green-400" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
      {copied ? "Copied" : "Copy"}
    </button>
  );
}

function SectionCard({
  section,
  index,
}: {
  section: AnalysisResult["sections"][0];
  index: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), index * 100);
    return () => clearTimeout(timer);
  }, [index]);

  return (
    <div
      className={cn(
        "group relative rounded-2xl border border-slate-800/60 bg-slate-900/40 p-8 transition-all duration-700 backdrop-blur-sm",
        visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
        "hover:bg-slate-800/40 hover:border-slate-700/80 hover:shadow-2xl hover:shadow-blue-500/5"
      )}
    >
      <div className="absolute -left-px top-10 h-10 w-[2px] bg-gradient-to-b from-transparent via-blue-500/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
      
      <div className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/80 text-2xl shadow-inner group-hover:scale-110 transition-transform duration-300">
            {section.emoji}
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight">{section.title}</h3>
            <div className="h-1 w-8 rounded-full bg-blue-500/20 mt-1" />
          </div>
        </div>
        <CopyButton text={section.content} />
      </div>

      <div className="prose prose-invert prose-blue max-w-none 
        prose-p:text-slate-300 prose-p:leading-relaxed prose-p:text-[15px]
        prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight
        prose-code:text-blue-300 prose-code:bg-blue-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-medium prose-code:text-[13px]
        prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-slate-800/80 prose-pre:rounded-xl prose-pre:shadow-2xl
        prose-strong:text-white prose-strong:font-bold
        prose-ul:text-slate-300 prose-li:marker:text-blue-500
        prose-a:text-blue-400 hover:prose-a:text-blue-300 transition-colors
      ">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {section.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}

export function AnalysisOutput({ result }: AnalysisOutputProps) {
  const refId = useState(() => Math.random().toString(36).substring(7).toUpperCase())[0];

  return (
    <div className="w-full space-y-8 pb-20">
      {/* Quick facts bar */}
      {result.quickFacts?.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {result.quickFacts.map((fact) => (
            <div
              key={fact.label}
              className="group relative overflow-hidden rounded-2xl border border-slate-800/60 bg-slate-900/40 p-5 backdrop-blur-sm transition-all hover:bg-slate-800/60"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">
                <span className="text-lg grayscale group-hover:grayscale-0 transition-all">{fact.icon}</span>
                <span>{fact.label}</span>
              </div>
              <p className="relative font-black text-white text-lg truncate group-hover:text-blue-400 transition-colors">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-700/40 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-8 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Search className="h-24 w-24 text-blue-500" />
        </div>
        
        <div className="relative mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-400">
              Executive Summary
            </p>
          </div>
          <CopyButton text={result.summary} />
        </div>
        <p className="relative text-lg text-slate-200 leading-relaxed font-medium italic">
          &ldquo;{result.summary}&rdquo;
        </p>
      </div>

      {/* Warning flags */}
      {result.warningFlags?.filter(Boolean).length > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
            </div>
            <span className="text-sm font-bold uppercase tracking-widest text-amber-500">
              Complexity & Risk Alerts
            </span>
          </div>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
            {result.warningFlags.filter(Boolean).map((flag, i) => (
              <li key={i} className="flex items-start gap-2 text-[13px] font-medium text-amber-200/70">
                <span className="text-amber-500 mt-0.5">•</span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-6">
        {result.sections?.map((section, i) => (
          <SectionCard key={section.title} section={section} index={i} />
        ))}
      </div>

      {/* Footer */}
      <div className="pt-8 text-center">
        <div className="inline-flex items-center gap-3 rounded-full border border-slate-800/50 bg-slate-900/50 px-6 py-2.5">
           <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
             Analysis Ref ID: <span className="text-slate-500">{refId}</span>
           </p>
           <div className="h-3 w-px bg-slate-800" />
           <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
             {new Date(result.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
           </p>
        </div>
      </div>
    </div>
  );
}
