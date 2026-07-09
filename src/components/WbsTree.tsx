"use client";

import { useState } from "react";
import type { WbsNode, WbsStatus } from "@/types/wbs";
import { STATUS_COLORS, STATUS_LABELS } from "@/types/wbs";

type Props = {
  node: WbsNode;
  depth: number;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAddChild: (parentId: string) => void;
  onDelete: (id: string) => void;
};

export function WbsTreeNode({
  node,
  depth,
  selectedId,
  onSelect,
  onAddChild,
  onDelete,
}: Props) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = node.children.length > 0;
  const isSelected = selectedId === node.id;

  return (
    <div>
      <div
        className={`group flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors ${
          isSelected ? "bg-indigo-50 ring-1 ring-indigo-200" : "hover:bg-slate-50"
        }`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex h-5 w-5 shrink-0 items-center justify-center text-slate-400 hover:text-slate-600"
          aria-label={expanded ? "折りたたむ" : "展開する"}
        >
          {hasChildren ? (expanded ? "▼" : "▶") : "·"}
        </button>

        <button
          type="button"
          onClick={() => onSelect(node.id)}
          className="flex min-w-0 flex-1 items-center gap-2 text-left"
        >
          <span className="truncate text-sm font-medium text-slate-800">{node.name}</span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[node.status]}`}
          >
            {STATUS_LABELS[node.status]}
          </span>
          <span className="shrink-0 text-xs text-slate-400">{node.progress}%</span>
        </button>

        <div className="flex shrink-0 gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            type="button"
            onClick={() => onAddChild(node.id)}
            className="rounded px-1.5 py-0.5 text-xs text-indigo-600 hover:bg-indigo-50"
            title="子タスクを追加"
          >
            +
          </button>
          {depth > 0 && (
            <button
              type="button"
              onClick={() => onDelete(node.id)}
              className="rounded px-1.5 py-0.5 text-xs text-red-500 hover:bg-red-50"
              title="削除"
            >
              ×
            </button>
          )}
        </div>
      </div>

      {expanded &&
        node.children.map((child) => (
          <WbsTreeNode
            key={child.id}
            node={child}
            depth={depth + 1}
            selectedId={selectedId}
            onSelect={onSelect}
            onAddChild={onAddChild}
            onDelete={onDelete}
          />
        ))}
    </div>
  );
}

type DetailProps = {
  node: WbsNode;
  onUpdate: (id: string, updates: Partial<Pick<WbsNode, "name" | "description" | "status" | "progress">>) => void;
};

export function WbsNodeDetail({ node, onUpdate }: DetailProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">タスク名</label>
        <input
          type="text"
          value={node.name}
          onChange={(e) => onUpdate(node.id, { name: e.target.value })}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-slate-500">説明</label>
        <textarea
          value={node.description}
          onChange={(e) => onUpdate(node.id, { description: e.target.value })}
          rows={3}
          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">ステータス</label>
          <select
            value={node.status}
            onChange={(e) => onUpdate(node.id, { status: e.target.value as WbsStatus })}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-slate-500">
            進捗 ({node.progress}%)
          </label>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={node.progress}
            onChange={(e) => onUpdate(node.id, { progress: Number(e.target.value) })}
            className="w-full"
          />
        </div>
      </div>
    </div>
  );
}
