import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "CodeMind — Understand any codebase in 30 seconds",
  description:
    "Role-aware GitHub repository onboarding powered by Gemini AI. Get a personalized codebase overview as a new engineer, PR reviewer, tech lead, job candidate, or stakeholder.",
  keywords: [
    "github",
    "codebase",
    "onboarding",
    "AI",
    "developer tools",
    "code review",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="antialiased">{children}</body>
    </html>
  );
}
