import type { GroupNode, QueryNode } from "@/types/query";

/*
 * Immutable tree edits. Each helper returns the same object for every branch
 * it did not touch, so memoised rows and groups skip re-rendering.
 */

/** Applies `update` to the node with `id`. Returns `root` itself when nothing changed. */
export function updateNode(root: GroupNode, id: string, update: (node: QueryNode) => QueryNode): GroupNode {
  if (root.id === id) {
    const next = update(root);
    return next.kind === "group" ? next : root;
  }

  let changed = false;
  const children = root.children.map((child) => {
    const next =
      child.id === id ? update(child) : child.kind === "group" ? updateNode(child, id, update) : child;
    if (next !== child) changed = true;
    return next;
  });

  return changed ? { ...root, children } : root;
}

export function appendChild(root: GroupNode, groupId: string, child: QueryNode): GroupNode {
  return updateNode(root, groupId, (node) =>
    node.kind === "group" ? { ...node, children: [...node.children, child] } : node,
  );
}

/** Removes a rule or nested group at any depth. The root itself is never removed. */
export function removeNode(root: GroupNode, id: string): GroupNode {
  let changed = false;
  const children: QueryNode[] = [];

  for (const child of root.children) {
    if (child.id === id) {
      changed = true;
      continue;
    }
    const next = child.kind === "group" ? removeNode(child, id) : child;
    if (next !== child) changed = true;
    children.push(next);
  }

  return changed ? { ...root, children } : root;
}

