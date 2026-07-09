export type WbsStatus = "not_started" | "in_progress" | "completed" | "blocked";

export type WbsNode = {
  id: string;
  name: string;
  description: string;
  status: WbsStatus;
  progress: number;
  children: WbsNode[];
};

export const STATUS_LABELS: Record<WbsStatus, string> = {
  not_started: "未着手",
  in_progress: "進行中",
  completed: "完了",
  blocked: "ブロック",
};

export const STATUS_COLORS: Record<WbsStatus, string> = {
  not_started: "bg-slate-100 text-slate-600",
  in_progress: "bg-blue-100 text-blue-700",
  completed: "bg-green-100 text-green-700",
  blocked: "bg-red-100 text-red-700",
};

export function createNode(name = "新しいタスク"): WbsNode {
  return {
    id: crypto.randomUUID(),
    name,
    description: "",
    status: "not_started",
    progress: 0,
    children: [],
  };
}

export function createInitialTree(): WbsNode {
  return {
    id: crypto.randomUUID(),
    name: "プロジェクト",
    description: "WBS のルートノード",
    status: "in_progress",
    progress: 0,
    children: [
      {
        id: crypto.randomUUID(),
        name: "要件定義",
        description: "プロジェクトの要件を整理する",
        status: "completed",
        progress: 100,
        children: [],
      },
      {
        id: crypto.randomUUID(),
        name: "設計",
        description: "システム設計・UI設計",
        status: "in_progress",
        progress: 40,
        children: [],
      },
      {
        id: crypto.randomUUID(),
        name: "実装",
        description: "開発・テスト",
        status: "not_started",
        progress: 0,
        children: [],
      },
    ],
  };
}

export function findNode(root: WbsNode, id: string): WbsNode | null {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNode(child, id);
    if (found) return found;
  }
  return null;
}

export function updateNode(
  root: WbsNode,
  id: string,
  updater: (node: WbsNode) => WbsNode,
): WbsNode {
  if (root.id === id) return updater(root);
  return {
    ...root,
    children: root.children.map((child) => updateNode(child, id, updater)),
  };
}

export function deleteNode(root: WbsNode, id: string): WbsNode | null {
  if (root.id === id) return null;
  return {
    ...root,
    children: root.children
      .map((child) => deleteNode(child, id))
      .filter((child): child is WbsNode => child !== null),
  };
}

export function addChild(root: WbsNode, parentId: string, child: WbsNode): WbsNode {
  return updateNode(root, parentId, (node) => ({
    ...node,
    children: [...node.children, child],
  }));
}

export function countNodes(node: WbsNode): number {
  return 1 + node.children.reduce((sum, child) => sum + countNodes(child), 0);
}

export function calcOverallProgress(node: WbsNode): number {
  if (node.children.length === 0) return node.progress;
  const total = node.children.reduce((sum, child) => sum + calcOverallProgress(child), 0);
  return Math.round(total / node.children.length);
}
