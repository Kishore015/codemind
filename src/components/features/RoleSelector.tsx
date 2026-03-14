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
      <p className="mb-4 text-center text-sm font-medium text-slate-400">
        Who are you?
      </p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {ROLES.map((role) => {
          const isSelected = selectedRole === role.id;
          return (
            <button
              key={role.id}
              onClick={() => onSelect(role.id)}
              disabled={disabled}
              style={
                isSelected
                  ? {
                      borderColor: role.accentColor,
                      boxShadow: `0 0 0 1px ${role.accentColor}40, 0 0 20px ${role.accentColor}20`,
                    }
                  : {}
              }
              className={cn(
                "group relative flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all duration-200",
                "focus:outline-none focus:ring-2 focus:ring-blue-500/40",
                "disabled:cursor-not-allowed disabled:opacity-50",
                isSelected
                  ? "border-transparent bg-slate-800"
                  : "border-slate-700 bg-slate-900 hover:border-slate-500 hover:bg-slate-800/80",
              )}
            >
              {role.id === "new-engineer" && (
                <span className="absolute -top-2 -right-2 rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white">
                  Popular
                </span>
              )}
              <span className="text-3xl">{role.emoji}</span>
              <div>
                <p
                  className={cn(
                    "text-sm font-semibold",
                    isSelected ? "text-white" : "text-slate-300",
                  )}
                >
                  {role.title}
                </p>
                <p className="text-[11px] text-slate-500">{role.description}</p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
