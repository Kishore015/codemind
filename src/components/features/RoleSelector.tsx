"use client";

import { ROLES } from "@/config/roles";
import type { RoleId } from "@/types";
import { cn } from "@/lib/utils";

interface RoleSelectorProps {
  selectedRole: RoleId | null;
  onSelect: (role: RoleId) => void;
  disabled?: boolean;
}

export function RoleSelector({
  selectedRole,
  onSelect,
  disabled,
}: RoleSelectorProps) {
  return (
    <div className="w-full">
      <div className="mb-8 flex flex-col items-center gap-2">
        <h3 className="text-lg font-bold text-white tracking-tight">Choose Your Perspective</h3>
        <p className="text-sm text-slate-500 font-medium">
          We&apos;ll tailor the analysis to your specific needs
        </p>
      </div>
      
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {ROLES.map((role) => {
          const isSelected = selectedRole === role.id;
          return (
            <button
              key={role.id}
              onClick={() => onSelect(role.id)}
              disabled={disabled}
              className={cn(
                "group relative flex flex-col items-center gap-3 rounded-2xl p-5 text-center transition-all duration-300",
                "border backdrop-blur-sm",
                "disabled:cursor-not-allowed disabled:opacity-40",
                isSelected
                  ? "bg-slate-800/80 border-blue-500 shadow-[0_0_25px_-5px_rgba(59,130,246,0.3)] ring-1 ring-blue-500/50"
                  : "bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/40 hover:translate-y-[-4px] hover:shadow-xl hover:shadow-black/20"
              )}
            >
              {role.id === "new-engineer" && (
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-blue-600 px-3 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-lg shadow-blue-500/40">
                  Popular
                </span>
              )}
              
              <div className={cn(
                "flex h-14 w-14 items-center justify-center rounded-2xl text-4xl transition-transform duration-300 group-hover:scale-110",
                isSelected ? "bg-blue-500/10" : "bg-slate-800/50"
              )}>
                {role.emoji}
              </div>

              <div className="space-y-1">
                <p className={cn(
                  "text-sm font-bold tracking-tight transition-colors",
                  isSelected ? "text-white" : "text-slate-300 group-hover:text-white"
                )}>
                  {role.title}
                </p>
                <p className="text-[11px] font-medium leading-tight text-slate-500 transition-colors group-hover:text-slate-400">
                  {role.description}
                </p>
              </div>

              {isSelected && (
                <div className="absolute inset-x-0 -bottom-1 flex justify-center">
                  <div className="h-1 w-8 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
