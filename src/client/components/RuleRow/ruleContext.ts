import { createContext, useContext } from "react";
import type { RuleNode } from "@/types/query";

export type RuleContextValue = {
  rule: RuleNode;
  index: number;
};

export const RuleContext = createContext<RuleContextValue | null>(null);

export function useRule() {
  const value = useContext(RuleContext);
  if (!value) throw new Error("Rule parts must be used inside <RuleRow>");
  return value;
}

