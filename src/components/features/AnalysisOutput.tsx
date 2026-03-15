"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Copy, Check, AlertTriangle, Search, Download, FileText, FileJson, FileCode, Printer, ChevronDown } from "lucide-react";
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
        "hover:bg-slate-800/40 hover:border-slate-700/80 hover:shadow-2xl hover:shadow-blue-500/5",
        "print:border-slate-200 print:bg-white print:p-4 print:text-black print:shadow-none"
      )}
    >
      <div className="absolute -left-px top-10 h-10 w-[2px] bg-gradient-to-b from-transparent via-blue-500/50 to-transparent opacity-0 transition-opacity group-hover:opacity-100 print:hidden" />
      
      <div className="mb-6 flex items-start justify-between gap-4 print:mb-2">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800/80 text-2xl shadow-inner group-hover:scale-110 transition-transform duration-300 print:bg-slate-100 print:h-8 print:w-8 print:text-lg">
            {section.emoji}
          </div>
          <div>
            <h3 className="text-xl font-bold text-white tracking-tight print:text-black print:text-lg">{section.title}</h3>
            <div className="h-1 w-8 rounded-full bg-blue-500/20 mt-1 print:hidden" />
          </div>
        </div>
        <div className="print:hidden">
          <CopyButton text={section.content} />
        </div>
      </div>

      <div className="prose prose-invert prose-blue max-w-none 
        prose-p:text-slate-300 prose-p:leading-relaxed prose-p:text-[15px]
        prose-headings:text-white prose-headings:font-bold prose-headings:tracking-tight
        prose-code:text-blue-300 prose-code:bg-blue-500/10 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-medium prose-code:text-[13px]
        prose-pre:bg-[#0d1117] prose-pre:border prose-pre:border-slate-800/80 prose-pre:rounded-xl prose-pre:shadow-2xl
        prose-strong:text-white prose-strong:font-bold
        prose-ul:text-slate-300 prose-li:marker:text-blue-500
        prose-a:text-blue-400 hover:prose-a:text-blue-300 transition-colors
        print:prose-p:text-slate-800 print:prose-headings:text-black print:prose-strong:text-black print:prose-pre:bg-slate-50 print:prose-pre:text-slate-900 print:prose-code:text-blue-800
      ">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {section.content}
        </ReactMarkdown>
      </div>
    </div>
  );
}

export function AnalysisOutput({ result }: AnalysisOutputProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const a = document.createElement("a");
    const file = new Blob([content], { type: contentType });
    a.href = URL.createObjectURL(file);
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const getMarkdown = () => {
    let md = `# CodeMind Analysis: ${result.repoName}\n\n`;
    md += `**Role:** ${result.role}\n`;
    md += `**Generated:** ${new Date(result.generatedAt).toLocaleString()}\n\n`;
    md += `## Summary\n${result.summary}\n\n`;
    
    if (result.quickFacts?.length) {
      md += `## Quick Facts\n`;
      result.quickFacts.forEach(f => md += `- ${f.label}: ${f.value}\n`);
      md += `\n`;
    }

    result.sections.forEach(s => {
      md += `## ${s.emoji} ${s.title}\n${s.content}\n\n`;
    });

    return md;
  };

  const handleDownload = (format: 'md' | 'json' | 'txt' | 'pdf' | 'word') => {
    const repoSlug = result.repoName.replace(/\//g, "-");
    const date = new Date().toISOString().split('T')[0];
    const fileName = `codemind-analysis-${repoSlug}-${date}`;

    switch (format) {
      case 'md':
        downloadFile(getMarkdown(), `${fileName}.md`, "text/markdown");
        break;
      case 'json':
        downloadFile(JSON.stringify(result, null, 2), `${fileName}.json`, "application/json");
        break;
      case 'txt':
        downloadFile(getMarkdown(), `${fileName}.txt`, "text/plain");
        break;
      case 'word':
        // Simple HTML to Word hack
        const html = `
          <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
          <head><meta charset='utf-8'><title>${result.repoName} Analysis</title></head>
          <body style="font-family: Arial, sans-serif; line-height: 1.6;">
            <h1>CodeMind Analysis: ${result.repoName}</h1>
            <p><strong>Role:</strong> ${result.role}</p>
            <p><strong>Generated:</strong> ${new Date(result.generatedAt).toLocaleString()}</p>
            <hr/>
            <h2>Summary</h2>
            <p>${result.summary}</p>
            ${result.sections.map(s => `<h3>${s.emoji} ${s.title}</h3><div>${s.content.replace(/\n/g, '<br/>')}</div>`).join('')}
          </body>
          </html>
        `;
        downloadFile(html, `${fileName}.doc`, "application/msword");
        break;
      case 'pdf':
        window.print();
        break;
    }
    setShowDownloadMenu(false);
  };

  return (
    <div className="w-full space-y-8 pb-20">
      {/* Download Action Bar */}
      <div className="flex justify-end print:hidden">
        <div className="relative">
          <button
            onClick={() => setShowDownloadMenu(!showDownloadMenu)}
            className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-2 text-sm font-bold text-blue-400 backdrop-blur-sm transition-all hover:bg-blue-500/20"
          >
            <Download className="h-4 w-4" />
            Download Report
            <ChevronDown className={cn("h-4 w-4 transition-transform", showDownloadMenu && "rotate-180")} />
          </button>
          
          {showDownloadMenu && (
            <>
              <div 
                className="fixed inset-0 z-20" 
                onClick={() => setShowDownloadMenu(false)}
              />
              <div className="absolute right-0 mt-2 w-48 z-30 overflow-hidden rounded-xl border border-slate-800 bg-slate-900 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                <div className="p-1">
                  <button onClick={() => handleDownload('md')} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                    <FileCode className="h-4 w-4 text-blue-400" />
                    Markdown (.md)
                  </button>
                  <button onClick={() => handleDownload('word')} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                    <FileText className="h-4 w-4 text-blue-500" />
                    Word (.doc)
                  </button>
                  <button onClick={() => handleDownload('pdf')} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                    <Printer className="h-4 w-4 text-red-400" />
                    PDF (Print)
                  </button>
                  <div className="h-px bg-slate-800 my-1 mx-2" />
                  <button onClick={() => handleDownload('json')} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                    <FileJson className="h-4 w-4 text-amber-400" />
                    JSON (.json)
                  </button>
                  <button onClick={() => handleDownload('txt')} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800 hover:text-white rounded-lg transition-colors">
                    <FileText className="h-4 w-4 text-slate-400" />
                    Plain Text (.txt)
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="print:block hidden mb-8 text-center">
        <h1 className="text-3xl font-bold text-black">CodeMind Analysis Report</h1>
        <p className="text-slate-600">Generated for ${result.repoName}</p>
        <hr className="my-4 border-slate-300" />
      </div>

      {/* Quick facts bar */}
      {result.quickFacts?.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 animate-in fade-in slide-in-from-bottom-4 duration-500 print:grid-cols-2">
          {result.quickFacts.map((fact) => (
            <div
              key={fact.label}
              className="group relative overflow-hidden rounded-2xl border border-slate-800/60 bg-slate-900/40 p-5 backdrop-blur-sm transition-all hover:bg-slate-800/60 print:bg-white print:border-slate-200 print:shadow-none"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity print:hidden" />
              <div className="relative flex items-center gap-2.5 text-xs font-bold uppercase tracking-widest text-slate-500 mb-2 print:text-slate-400">
                <span className="text-lg grayscale group-hover:grayscale-0 transition-all print:grayscale-0">{fact.icon}</span>
                <span>{fact.label}</span>
              </div>
              <p className="relative font-black text-white text-lg truncate group-hover:text-blue-400 transition-colors print:text-black">
                {fact.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Summary */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-700/40 bg-gradient-to-br from-slate-900/80 to-slate-950/80 p-8 shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-bottom-6 duration-700 print:bg-white print:border-slate-200 print:shadow-none print:text-black">
        <div className="absolute top-0 right-0 p-8 opacity-5 print:hidden">
           <Search className="h-24 w-24 text-blue-500" />
        </div>
        
        <div className="relative mb-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-blue-500 animate-pulse print:hidden" />
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-400 print:text-blue-600">
              Executive Summary
            </p>
          </div>
          <div className="print:hidden">
            <CopyButton text={result.summary} />
          </div>
        </div>
        <p className="relative text-lg text-slate-200 leading-relaxed font-medium italic print:text-black">
          &ldquo;{result.summary}&rdquo;
        </p>
      </div>

      {/* Warning flags */}
      {result.warningFlags?.filter(Boolean).length > 0 && (
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-6 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-2 print:border-amber-200 print:bg-amber-50 print:text-amber-900">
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
              <li key={i} className="flex items-start gap-2 text-[13px] font-medium text-amber-200/70 print:text-amber-800">
                <span className="text-amber-500 mt-0.5">•</span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Sections */}
      <div className="space-y-6 print:space-y-4">
        {result.sections?.map((section, i) => (
          <SectionCard key={section.title} section={section} index={i} />
        ))}
      </div>

      {/* Footer */}
      <div className="pt-8 text-center print:pt-4">
        <div className="inline-flex items-center gap-3 rounded-full border border-slate-800/50 bg-slate-900/50 px-6 py-2.5 print:border-none print:bg-transparent">
           <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
             CodeMind Analysis
           </p>
           <div className="h-3 w-px bg-slate-800 print:bg-slate-200" />
           <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-600">
             {new Date(result.generatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
           </p>
        </div>
      </div>
    </div>
  );
}
