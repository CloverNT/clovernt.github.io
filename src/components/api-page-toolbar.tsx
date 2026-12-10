'use client';

import { useEffect, useMemo, useRef } from 'react';
import {
  Layers,
  ListCollapse,
  ListTree,
  Search,
  X,
} from 'lucide-react';
import {
  type RegisteredSymbolItem,
  useApiPageContext,
} from '@/components/api-reference-context';
import { cn } from '@/lib/cn';

const SYMBOL_KIND_LABELS: Record<RegisteredSymbolItem['kind'], string> = {
  method: '接口',
  struct: '结构体',
  enum: '枚举',
  event: '事件',
  property: '字段',
};

const SYMBOL_KIND_STYLES: Record<RegisteredSymbolItem['kind'], string> = {
  method: 'bg-fd-primary/10 text-fd-primary',
  struct: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  enum: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  event: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  property: 'bg-fd-muted text-fd-muted-foreground',
};

/**
 * Page-top contextual lookup toolbar for dense API reference pages.
 * Provides live symbol/parameter/field filtering, instant quick-jump results,
 * section navigation pills, and a global Detailed vs Compact view toggle.
 */
export function ApiPageToolbar({ forceShow = false }: { forceShow?: boolean }) {
  const ctx = useApiPageContext();
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!ctx) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === 'f' || e.key === 'F')) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      } else if (
        e.key === 'Escape' &&
        document.activeElement === inputRef.current
      ) {
        if (ctx.filterQuery) {
          ctx.setFilterQuery('');
        } else {
          inputRef.current?.blur();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ctx]);

  const matchedSymbols = useMemo(() => {
    if (!ctx || !ctx.normalizedQuery) return [];
    const q = ctx.normalizedQuery;
    const exactAndPrefix: RegisteredSymbolItem[] = [];
    const bodyMatches: RegisteredSymbolItem[] = [];

    for (const sym of ctx.symbols) {
      const lowerName = sym.name.toLowerCase();
      if (lowerName.includes(q)) {
        exactAndPrefix.push(sym);
      } else if (sym.searchText.includes(q)) {
        bodyMatches.push(sym);
      }
    }
    return [...exactAndPrefix, ...bodyMatches];
  }, [ctx]);

  const topLevelCount = useMemo(() => {
    if (!ctx) return 0;
    const primary = ctx.symbols.filter((s) => s.kind !== 'property').length;
    return primary > 0 ? primary : ctx.symbols.length;
  }, [ctx]);

  if (!ctx) return null;

  const shouldRender =
    forceShow || (ctx.isReferencePage && topLevelCount >= 4);
  if (!shouldRender) return null;

  const hasMethodItems = ctx.symbols.some((s) => s.kind === 'method');

  return (
    <div className="not-prose mt-1 mb-2 rounded-2xl border border-fd-border bg-fd-card/95 p-3 text-sm shadow-xs">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fd-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            spellCheck={false}
            autoComplete="off"
            value={ctx.filterQuery}
            onChange={(e) => ctx.setFilterQuery(e.target.value)}
            placeholder={`检索本页 ${topLevelCount} 项接口与数据结构，支持参数、字段与说明 (Alt+F)...`}
            className="h-9 w-full rounded-xl border border-fd-border bg-fd-background pr-8 pl-9 text-xs text-fd-foreground placeholder:text-fd-muted-foreground focus:border-fd-primary focus:ring-2 focus:ring-fd-primary/20 focus:outline-none"
          />
          {ctx.filterQuery ? (
            <button
              type="button"
              aria-label="清除检索条件"
              onClick={() => {
                ctx.setFilterQuery('');
                inputRef.current?.focus();
              }}
              className="absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded-md p-1 text-fd-muted-foreground outline-none hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
            >
              <X className="size-3.5" />
            </button>
          ) : null}
        </div>

        {hasMethodItems ? (
          <div
            role="group"
            aria-label="接口展示密度"
            className="inline-flex h-9 shrink-0 items-center rounded-xl border border-fd-border bg-fd-background p-0.5 text-xs"
          >
            <button
              type="button"
              onClick={() => ctx.setDensity('detailed')}
              className={cn(
                'inline-flex h-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring',
                ctx.density === 'detailed'
                  ? 'bg-fd-primary/12 text-fd-primary'
                  : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              <ListTree className="size-3.5" />
              <span>详细参数</span>
            </button>
            <button
              type="button"
              onClick={() => ctx.setDensity('compact')}
              className={cn(
                'inline-flex h-full cursor-pointer items-center gap-1.5 rounded-lg px-2.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring',
                ctx.density === 'compact'
                  ? 'bg-fd-primary/12 text-fd-primary'
                  : 'text-fd-muted-foreground hover:text-fd-foreground',
              )}
            >
              <ListCollapse className="size-3.5" />
              <span>紧凑概览</span>
            </button>
          </div>
        ) : null}
      </div>

      {ctx.sections.length > 1 && !ctx.normalizedQuery ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-fd-border/60 pt-2.5">
          <span className="inline-flex items-center gap-1 pe-1 text-[11px] font-medium text-fd-muted-foreground">
            <Layers className="size-3" />
            <span>快速定位</span>
          </span>
          {ctx.sections.map((sec) => (
            <button
              key={sec.anchorId}
              type="button"
              onClick={() => ctx.jumpToAnchor(sec.anchorId)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-fd-border/75 bg-fd-background px-2.5 py-0.5 text-xs text-fd-foreground/85 outline-none transition-colors hover:border-fd-primary/40 hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
            >
              <span className="max-w-48 truncate">{sec.title}</span>
              <span className="rounded bg-fd-muted px-1 font-mono text-[10px] text-fd-muted-foreground">
                {sec.count}
              </span>
            </button>
          ))}
        </div>
      ) : null}

      {ctx.normalizedQuery ? (
        <div className="mt-2.5 border-t border-fd-border/60 pt-2.5">
          <div className="mb-1.5 flex items-center justify-between text-xs text-fd-muted-foreground">
            <span>
              共匹配 <strong className="text-fd-foreground">{matchedSymbols.length}</strong> 项（点击可直接跳转，下方表格已同步过滤）
            </span>
            {matchedSymbols.length === 0 ? (
              <button
                type="button"
                onClick={() => ctx.setFilterQuery('')}
                className="cursor-pointer rounded text-fd-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-fd-ring"
              >
                重置检索
              </button>
            ) : null}
          </div>
          {matchedSymbols.length > 0 ? (
            <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
              {matchedSymbols.slice(0, 36).map((sym) => (
                <button
                  key={sym.id}
                  type="button"
                  onClick={() => ctx.jumpToAnchor(sym.id)}
                  title={sym.summary}
                  className="inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-lg border border-fd-border bg-fd-background px-2 py-1 text-xs outline-none transition-colors hover:border-fd-primary/50 hover:bg-fd-accent focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  <span
                    className={cn(
                      'shrink-0 rounded px-1 py-0.25 text-[10px] font-medium',
                      SYMBOL_KIND_STYLES[sym.kind],
                    )}
                  >
                    {SYMBOL_KIND_LABELS[sym.kind]}
                  </span>
                  <code className="truncate font-mono text-xs font-medium text-fd-foreground">
                    {sym.name}
                  </code>
                </button>
              ))}
              {matchedSymbols.length > 36 ? (
                <span className="self-center px-1.5 text-xs text-fd-muted-foreground">
                  +{matchedSymbols.length - 36} 项已在正文中列出
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
