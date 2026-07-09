"use client";

import { useCallback, useEffect, useState } from "react";
import { WbsNodeDetail, WbsTreeNode } from "@/components/WbsTree";
import {
  addChild,
  calcOverallProgress,
  countNodes,
  createInitialTree,
  createNode,
  deleteNode,
  findNode,
  updateNode,
  type WbsNode,
} from "@/types/wbs";

const STORAGE_KEY = "wbs-tree";

export default function WbsApp() {
  const [tree, setTree] = useState<WbsNode | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as WbsNode;
        setTree(parsed);
        setSelectedId(parsed.id);
        return;
      } catch {
        // fall through to default
      }
    }
    const initial = createInitialTree();
    setTree(initial);
    setSelectedId(initial.id);
  }, []);

  useEffect(() => {
    if (tree) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tree));
    }
  }, [tree]);

  const handleUpdate = useCallback(
    (id: string, updates: Partial<Pick<WbsNode, "name" | "description" | "status" | "progress">>) => {
      setTree((prev) => (prev ? updateNode(prev, id, (node) => ({ ...node, ...updates })) : prev));
    },
    [],
  );

  const handleAddChild = useCallback((parentId: string) => {
    const child = createNode();
    setTree((prev) => (prev ? addChild(prev, parentId, child) : prev));
    setSelectedId(child.id);
  }, []);

  const handleDelete = useCallback(
    (id: string) => {
      if (!tree || tree.id === id) return;
      const next = deleteNode(tree, id);
      if (next) {
        setTree(next);
        setSelectedId(next.id);
      }
    },
    [tree],
  );

  const handleExport = () => {
    if (!tree) return;
    const blob = new Blob([JSON.stringify(tree, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wbs-export.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as WbsNode;
        setTree(parsed);
        setSelectedId(parsed.id);
      } catch {
        alert("JSON ファイルの読み込みに失敗しました");
      }
    };
    input.click();
  };

  const handleReset = () => {
    if (!confirm("サンプルデータに戻しますか？現在のデータは上書きされます。")) return;
    const initial = createInitialTree();
    setTree(initial);
    setSelectedId(initial.id);
  };

  if (!tree) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">読み込み中...</div>
    );
  }

  const selectedNode = selectedId ? findNode(tree, selectedId) : null;
  const overallProgress = calcOverallProgress(tree);
  const totalNodes = countNodes(tree);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <h1 className="text-xl font-bold text-slate-900">WBS Manager</h1>
            <p className="text-sm text-slate-500">作業分解構造（Work Breakdown Structure）管理ツール</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleImport}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              インポート
            </button>
            <button
              type="button"
              onClick={handleExport}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              エクスポート
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50"
            >
              リセット
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-6 py-6">
        <div className="mb-6 grid grid-cols-3 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">全体進捗</p>
            <p className="mt-1 text-2xl font-bold text-indigo-600">{overallProgress}%</p>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-indigo-500 transition-all"
                style={{ width: `${overallProgress}%` }}
              />
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">タスク数</p>
            <p className="mt-1 text-2xl font-bold text-slate-800">{totalNodes}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <p className="text-xs font-medium text-slate-500">選択中</p>
            <p className="mt-1 truncate text-lg font-semibold text-slate-800">
              {selectedNode?.name ?? "—"}
            </p>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">WBS ツリー</h2>
            <WbsTreeNode
              node={tree}
              depth={0}
              selectedId={selectedId}
              onSelect={setSelectedId}
              onAddChild={handleAddChild}
              onDelete={handleDelete}
            />
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-4">
            <h2 className="mb-3 text-sm font-semibold text-slate-700">タスク詳細</h2>
            {selectedNode ? (
              <WbsNodeDetail node={selectedNode} onUpdate={handleUpdate} />
            ) : (
              <p className="text-sm text-slate-400">ツリーからタスクを選択してください</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
