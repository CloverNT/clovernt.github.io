'use client';

import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Check, FileCode, Hash, Search, X } from 'lucide-react';
import {
  findEnclosingH2,
  InteractiveTypeExpression,
  type RegisteredFieldPreview,
  useApiPageContext,
} from '@/components/api-reference-context';
import type { TypeNode } from '@/components/type-table';
import type { ApiTypeKind } from '@/lib/api-type-registry';
import { cn } from '@/lib/cn';

export interface StructTableProps {
  id?: string;
  name: string;
  kind?: Extract<ApiTypeKind, 'struct' | 'enum' | 'interface' | 'class'>;
  header?: string;
  summary?: string;
  fields: Record<string, TypeNode>;
  className?: string;
}

function nodeToText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeToText).join(' ');
  }
  return '';
}

function toKebabId(name: string): string {
  return `struct-${name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()}`;
}

export function StructTable({
  id,
  name,
  kind = 'struct',
  header,
  summary,
  fields,
  className,
}: StructTableProps) {
  const reactId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctx = useApiPageContext();
  const [localFilter, setLocalFilter] = useState('');
  const [copied, setCopied] = useState(false);

  const anchorId = id ?? toKebabId(name);
  const entries = useMemo(() => Object.entries(fields), [fields]);

  useEffect(() => {
    if (!ctx) return;

    const previewFields: RegisteredFieldPreview[] = entries.map(
      ([fname, fitem]) => ({
        name: fname,
        type: nodeToText(fitem.type),
        description: nodeToText(fitem.description),
        required: fitem.required,
        defaultValue:
          fitem.default !== undefined ? nodeToText(fitem.default) : undefined,
      }),
    );

    const unregisterStruct = ctx.registerStruct(reactId, {
      id: anchorId,
      name,
      kind,
      summary,
      header,
      fields: previewFields,
    });

    const enclosingH2 = containerRef.current
      ? findEnclosingH2(containerRef.current)
      : null;

    const unregisterGroup = ctx.registerGroup(
      reactId,
      enclosingH2
        ? {
            groupId: reactId,
            anchorId: enclosingH2.id,
            title: enclosingH2.title,
            kind: 'structs',
            count: 1,
          }
        : null,
      [
      {
        id: anchorId,
        name,
        signature: name,
        kind: kind === 'enum' ? 'enum' : 'struct',
        summary: summary ?? '',
        searchText: `${name} ${summary ?? ''} ${header ?? ''} ${previewFields
          .map((f) => `${f.name} ${f.type} ${f.description}`)
          .join(' ')}`.toLowerCase(),
      },
      ...previewFields.map((f) => ({
        id: `${anchorId}-${f.name}`,
        name: `${name}.${f.name}`,
        signature: f.name,
        kind: 'property' as const,
        summary: f.description,
        searchText: `${name} ${f.name} ${f.type} ${f.description}`.toLowerCase(),
      })),
    ]);

    return () => {
      unregisterStruct();
      unregisterGroup();
    };
  }, [ctx, reactId, anchorId, name, kind, summary, header, entries]);

  const activeQuery = (
    localFilter.trim() ||
    ctx?.normalizedQuery ||
    ''
  ).toLowerCase();

  const filteredEntries = useMemo(() => {
    if (!activeQuery) return entries;
    if (!localFilter.trim() && name.toLowerCase().includes(activeQuery)) {
      return entries;
    }
    return entries.filter(([fname, fitem]) =>
      `${fname} ${nodeToText(fitem.type)} ${nodeToText(fitem.description)}`
        .toLowerCase()
        .includes(activeQuery),
    );
  }, [entries, activeQuery, localFilter, name]);

  if (
    ctx?.normalizedQuery &&
    !localFilter.trim() &&
    filteredEntries.length === 0 &&
    !(summary && summary.toLowerCase().includes(ctx.normalizedQuery))
  ) {
    return <div ref={containerRef} id={anchorId} className="hidden" aria-hidden />;
  }

  const isHighlighted = ctx?.highlightedId === anchorId;
  const showFieldSearch = entries.length >= 8;

  return (
    <div
      ref={containerRef}
      id={anchorId}
      className={cn(
        'not-prose @container my-5 overflow-hidden rounded-2xl border bg-fd-card text-sm text-fd-card-foreground transition-all scroll-m-24',
        isHighlighted
          ? 'border-fd-primary ring-2 ring-fd-primary/25'
          : 'border-fd-border',
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border/70 bg-fd-muted/40 px-4 py-2.5">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span
            className={cn(
              'rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold',
              kind === 'enum'
                ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400',
            )}
          >
            {kind}
          </span>
          <code className="font-mono text-[0.9375rem] font-semibold text-fd-foreground">
            {name}
          </code>
          <span className="rounded-full bg-fd-muted px-2 py-0.25 text-[11px] text-fd-muted-foreground">
            {entries.length} {kind === 'enum' ? '个枚举值' : '个字段'}
          </span>
          {header ? (
            <span className="inline-flex items-center gap-1 rounded bg-fd-background/80 px-2 py-0.5 font-mono text-[11px] text-fd-muted-foreground ring-1 ring-fd-border/70">
              <FileCode className="size-3 shrink-0" />
              <span>{header}</span>
            </span>
          ) : null}
          <button
            type="button"
            aria-label="复制结构体链接"
            title="复制此类型链接"
            onClick={() => {
              if (typeof window === 'undefined') return;
              const url = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(anchorId)}`;
              window.history.replaceState(
                null,
                '',
                `#${encodeURIComponent(anchorId)}`,
              );
              void navigator.clipboard?.writeText(url);
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1400);
            }}
            className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md text-fd-muted-foreground outline-none hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            {copied ? (
              <Check className="size-3.5 text-emerald-500" />
            ) : (
              <Hash className="size-3.5" />
            )}
          </button>
        </div>

        {showFieldSearch ? (
          <div className="relative w-48 max-w-full">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-fd-muted-foreground" />
            <input
              type="text"
              spellCheck={false}
              autoComplete="off"
              value={localFilter}
              onChange={(e) => setLocalFilter(e.target.value)}
              placeholder="筛选字段..."
              className="h-7 w-full rounded-lg border border-fd-border bg-fd-background pr-6 pl-7 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:outline-none"
            />
            {localFilter ? (
              <button
                type="button"
                aria-label="清除字段筛选"
                onClick={() => setLocalFilter('')}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-fd-muted-foreground outline-none hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
              >
                <X className="size-3" />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {summary ? (
        <div className="border-b border-fd-border/60 bg-fd-background/60 px-4 py-2 text-[0.8125rem] leading-relaxed text-fd-muted-foreground">
          {summary}
        </div>
      ) : null}

      <div className="hidden grid-cols-[minmax(8.5rem,1.35fr)_minmax(8.5rem,1.35fr)_minmax(14rem,2.6fr)] items-center gap-x-4 border-b border-fd-border/60 bg-fd-muted/15 px-4 py-1.5 text-xs font-medium text-fd-muted-foreground @xl:grid">
        <span>{kind === 'enum' ? '枚举项' : '字段'}</span>
        <span>{kind === 'enum' ? '值' : '类型'}</span>
        <span>说明</span>
      </div>

      <div className="divide-y divide-fd-border/60">
        {filteredEntries.map(([fname, fitem]) => {
          const fieldAnchor = `${anchorId}-${fname}`;
          const isFieldHighlighted = ctx?.highlightedId === fieldAnchor;

          return (
            <div
              key={fname}
              id={fieldAnchor}
              className={cn(
                'grid scroll-m-24 grid-cols-1 items-baseline gap-x-4 gap-y-1.5 px-4 py-2.5 transition-colors hover:bg-fd-accent/30 @xl:grid-cols-[minmax(8.5rem,1.35fr)_minmax(8.5rem,1.35fr)_minmax(14rem,2.6fr)]',
                isFieldHighlighted && 'bg-fd-primary/8',
              )}
            >
              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <code className="font-mono text-[0.8125rem] font-semibold text-fd-primary break-all">
                  {fname}
                  {fitem.required === false ? (
                    <span className="text-fd-muted-foreground">?</span>
                  ) : null}
                </code>
                {fitem.required === true ? (
                  <span className="rounded bg-fd-primary/10 px-1.5 py-0.25 text-[10px] font-medium text-fd-primary">
                    必填
                  </span>
                ) : null}
              </div>

              <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                <InteractiveTypeExpression
                  type={fitem.type}
                  href={fitem.typeDescriptionLink}
                  sourceLabel={`${name}.${fname}`}
                  excludeTypeName={name}
                />
                {fitem.default !== undefined ? (
                  <span className="inline-flex items-center gap-1 rounded bg-fd-muted px-1.5 py-0.5 text-[11px] text-fd-muted-foreground">
                    <span>默认:</span>
                    <code className="font-mono text-fd-foreground">
                      {fitem.default}
                    </code>
                  </span>
                ) : null}
              </div>

              <div className="min-w-0 text-[0.8125rem] leading-relaxed whitespace-pre-line text-fd-foreground/90">
                {fitem.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
