import { createContext, useContext, type RefObject } from "react";
import type { GroupNode } from "@/types/query";

export type GroupContextValue = {
  group: GroupNode;
  depth: number;
  childrenRef: RefObject<HTMLUListElement>;
};

export const GroupContext = createContext<GroupContextValue | null>(null);

export function useGroup() {
  const value = useContext(GroupContext);
  if (!value) throw new Error("Group parts must be used inside <GroupCard>");
  return value;
}

