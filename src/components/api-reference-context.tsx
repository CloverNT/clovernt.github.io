'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import Link from 'fumadocs-core/link';
import { ArrowDownRight, CornerUpLeft, X } from 'lucide-react';
import { usePathname } from 'next/navigation';
import {
  type ApiTypeKind,
  GLOBAL_TYPE_REGISTRY,
  tokenizeTypeString,
} from '@/lib/api-type-registry';
import { cn } from '@/lib/cn';

export type ApiViewDensity = 'detailed' | 'compact';

export interface RegisteredFieldPreview {
  name: string;
  type: string;
  description: string;
  required?: boolean;
  defaultValue?: string;
}

export interface RegisteredStructInfo {
  id: string;
  name: string;
  kind: ApiTypeKind;
  summary?: string;
  header?: string;
  fields: RegisteredFieldPreview[];
}

export interface RegisteredSymbolItem {
  id: string;
  name: string;
  signature: string;
  kind: 'method' | 'struct' | 'enum' | 'event' | 'property';
  sectionTitle?: string;
  summary: string;
  searchText: string;
}

export interface RegisteredSectionGroup {
  groupId: string;
  anchorId: string;
  title: string;
  kind: 'methods' | 'structs' | 'events' | 'fields';
  count: number;
}

interface ReturnTargetState {
  scrollY: number;
  label: string;
}

interface PreviewPopoverState {
  struct: RegisteredStructInfo;
  anchorRect: DOMRect;
  sourceLabel?: string;
}

interface ApiPageContextValue {
  isReferencePage: boolean;
  filterQuery: string;
  normalizedQuery: string;
  setFilterQuery: (q: string) => void;
  density: ApiViewDensity;
  setDensity: (d: ApiViewDensity) => void;
  highlightedId: string | null;
  registerStruct: (key: string, info: RegisteredStructInfo) => () => void;
  registerGroup: (
    key: string,
    section: RegisteredSectionGroup | null,
    symbols: RegisteredSymbolItem[],
  ) => () => void;
  getSamePageStruct: (name: string) => RegisteredStructInfo | undefined;
  sections: RegisteredSectionGroup[];
  symbols: RegisteredSymbolItem[];
  jumpToAnchor: (targetId: string, sourceLabel?: string) => void;
  openStructPreview: (
    struct: RegisteredStructInfo,
    rect: DOMRect,
    sourceLabel?: string,
  ) => void;
  scheduleClosePreview: () => void;
  cancelClosePreview: () => void;
}

const ApiPageContext = createContext<ApiPageContextValue | null>(null);

export function useApiPageContext() {
  return useContext(ApiPageContext);
}

export function extractHeadingText(heading: Element): string {
  const cardAnchor = heading.querySelector(':scope > a[data-card]');
  if (cardAnchor) {
    const clone = cardAnchor.cloneNode(true) as Element;
    clone
      .querySelectorAll('button, .sr-only, [aria-hidden="true"]')
      .forEach((n) => n.remove());
    return (clone.textContent ?? '').trim();
  }
  const clone = heading.cloneNode(true) as Element;
  clone
    .querySelectorAll('button, .sr-only, [aria-hidden="true"]')
    .forEach((n) => n.remove());
  return (clone.textContent ?? '').trim();
}

export function formatSectionPillTitle(rawHeading: string): string {
  return (
    rawHeading
      .replace(/（[^）]*）/g, '')
      .replace(/\([^)]*\)/g, '')
      .split(/\s+\/\s+/)[0]
      ?.trim() || rawHeading.trim()
  );
}

export function findEnclosingH2(
  startEl: Element | null,
): { id: string; title: string } | null {
  let cursor = startEl?.previousElementSibling ?? null;
  let fallbackH3: { id: string; title: string } | null = null;
  let steps = 0;

  while (cursor && steps < 120) {
    if (cursor.tagName === 'H2') {
      const text = extractHeadingText(cursor);
      if (text && cursor.id) {
        return { id: cursor.id, title: formatSectionPillTitle(text) };
      }
    } else if (cursor.tagName === 'H3' && !fallbackH3) {
      const text = extractHeadingText(cursor);
      if (text && cursor.id) {
        fallbackH3 = { id: cursor.id, title: formatSectionPillTitle(text) };
      }
    }
    cursor = cursor.previousElementSibling;
    steps += 1;
  }

  return fallbackH3;
}

function getDocsScrollContainer(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  let cur: HTMLElement | null = document.getElementById('nd-page')?.parentElement ?? null;
  while (cur && cur !== document.body && cur !== document.documentElement) {
    const style = window.getComputedStyle(cur);
    if (
      (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
      cur.scrollHeight > cur.clientHeight
    ) {
      return cur;
    }
    cur = cur.parentElement;
  }
  return null;
}

const KIND_BADGE_LABELS: Record<ApiTypeKind, string> = {
  struct: 'struct',
  enum: 'enum',
  class: 'class',
  interface: 'interface',
  alias: 'type',
};

export function ApiPageProvider({
  slugs = [],
  children,
}: {
  slugs?: string[];
  children: ReactNode;
}) {
  const rootSegment = slugs[0] ?? '';
  const isReferencePage =
    (rootSegment === 'nt-api' && slugs.length > 1) ||
    (rootSegment === 'cpp-api' && slugs.length > 1) ||
    (rootSegment === 'js-api' && slugs.length > 1) ||
    (rootSegment === 'loader' && slugs[1] === 'reference');

  const [filterQuery, setFilterQuery] = useState('');
  const [density, setDensity] = useState<ApiViewDensity>('detailed');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [returnTarget, setReturnTarget] = useState<ReturnTargetState | null>(
    null,
  );
  const [preview, setPreview] = useState<PreviewPopoverState | null>(null);
  const [registrySnapshot, setRegistrySnapshot] = useState<{
    structsByName: Map<string, RegisteredStructInfo>;
    sections: RegisteredSectionGroup[];
    symbols: RegisteredSymbolItem[];
  }>(() => ({
    structsByName: new Map(),
    sections: [],
    symbols: [],
  }));

  const structsMapRef = useRef<Map<string, RegisteredStructInfo>>(new Map());
  const groupsMapRef = useRef<
    Map<
      string,
      {
        section: RegisteredSectionGroup | null;
        symbols: RegisteredSymbolItem[];
      }
    >
  >(new Map());
  const rafRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const scheduleRegistryBump = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const byName = new Map<string, RegisteredStructInfo>();
      for (const item of structsMapRef.current.values()) {
        byName.set(item.name, item);
      }

      const nextSections: RegisteredSectionGroup[] = [];
      const sectionByAnchor = new Map<string, RegisteredSectionGroup>();
      const nextSymbols: RegisteredSymbolItem[] = [];

      for (const entry of groupsMapRef.current.values()) {
        if (entry.section && entry.section.title) {
          const existing = sectionByAnchor.get(entry.section.anchorId);
          if (existing) {
            existing.count += entry.section.count;
          } else {
            const copy = { ...entry.section };
            sectionByAnchor.set(copy.anchorId, copy);
            nextSections.push(copy);
          }
        }
        nextSymbols.push(...entry.symbols);
      }

      setRegistrySnapshot({
        structsByName: byName,
        sections: nextSections,
        symbols: nextSymbols,
      });
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (highlightTimerRef.current !== null) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);

  const registerStruct = useCallback(
    (key: string, info: RegisteredStructInfo) => {
      structsMapRef.current.set(key, info);
      scheduleRegistryBump();
      return () => {
        structsMapRef.current.delete(key);
        scheduleRegistryBump();
      };
    },
    [scheduleRegistryBump],
  );

  const registerGroup = useCallback(
    (
      key: string,
      section: RegisteredSectionGroup | null,
      symbols: RegisteredSymbolItem[],
    ) => {
      groupsMapRef.current.set(key, { section, symbols });
      scheduleRegistryBump();
      return () => {
        groupsMapRef.current.delete(key);
        scheduleRegistryBump();
      };
    },
    [scheduleRegistryBump],
  );

  const { structsByName, sections, symbols } = registrySnapshot;

  const getSamePageStruct = useCallback(
    (name: string) => structsByName.get(name),
    [structsByName],
  );

  const flashHighlight = useCallback((targetId: string) => {
    setHighlightedId(targetId);
    if (highlightTimerRef.current !== null) {
      window.clearTimeout(highlightTimerRef.current);
    }
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedId((prev) => (prev === targetId ? null : prev));
    }, 2000);
  }, []);

  const jumpToAnchor = useCallback(
    (targetId: string, sourceLabel?: string) => {
      if (typeof window === 'undefined') return;
      const el = document.getElementById(targetId);
      if (!el) return;

      setPreview(null);
      if (sourceLabel) {
        const scroller = getDocsScrollContainer();
        setReturnTarget({
          scrollY: scroller ? scroller.scrollTop : window.scrollY,
          label: sourceLabel,
        });
      }

      window.history.replaceState(null, '', `#${encodeURIComponent(targetId)}`);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      flashHighlight(targetId);
    },
    [flashHighlight],
  );

  const cancelClosePreview = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleClosePreview = useCallback(() => {
    cancelClosePreview();
    closeTimerRef.current = window.setTimeout(() => {
      setPreview(null);
    }, 180);
  }, [cancelClosePreview]);

  const openStructPreview = useCallback(
    (
      struct: RegisteredStructInfo,
      anchorRect: DOMRect,
      sourceLabel?: string,
    ) => {
      cancelClosePreview();
      setPreview({ struct, anchorRect, sourceLabel });
    },
    [cancelClosePreview],
  );

  const normalizedQuery = filterQuery.trim().toLowerCase();

  const ctxValue = useMemo<ApiPageContextValue>(
    () => ({
      isReferencePage,
      filterQuery,
      normalizedQuery,
      setFilterQuery,
      density,
      setDensity,
      highlightedId,
      registerStruct,
      registerGroup,
      getSamePageStruct,
      sections,
      symbols,
      jumpToAnchor,
      openStructPreview,
      scheduleClosePreview,
      cancelClosePreview,
    }),
    [
      isReferencePage,
      filterQuery,
      normalizedQuery,
      density,
      highlightedId,
      registerStruct,
      registerGroup,
      getSamePageStruct,
      sections,
      symbols,
      jumpToAnchor,
      openStructPreview,
      scheduleClosePreview,
      cancelClosePreview,
    ],
  );

  return (
    <ApiPageContext.Provider value={ctxValue}>
      {children}
      {preview ? (
        <StructPreviewOverlay
          state={preview}
          onMouseEnter={cancelClosePreview}
          onMouseLeave={scheduleClosePreview}
          onClose={() => setPreview(null)}
          onJump={() => jumpToAnchor(preview.struct.id, preview.sourceLabel)}
        />
      ) : null}
      {returnTarget ? (
        <div className="fixed right-5 bottom-5 z-40 flex items-center gap-1 rounded-full border border-fd-border bg-fd-popover/95 px-3 py-1.5 text-xs font-medium text-fd-popover-foreground shadow-lg backdrop-blur-sm">
          <button
            type="button"
            onClick={() => {
              const targetY = returnTarget.scrollY;
              setReturnTarget(null);
              const scroller = getDocsScrollContainer();
              if (scroller) {
                scroller.scrollTo({ top: targetY, behavior: 'smooth' });
              } else {
                window.scrollTo({ top: targetY, behavior: 'smooth' });
              }
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full text-fd-primary outline-none hover:underline focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <CornerUpLeft className="size-3.5 shrink-0" />
            <span>
              返回 <code className="font-mono">{returnTarget.label}</code>
            </span>
          </button>
          <button
            type="button"
            aria-label="关闭返回提示"
            onClick={() => setReturnTarget(null)}
            className="ms-1 cursor-pointer rounded-full p-0.5 text-fd-muted-foreground outline-none hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <X className="size-3" />
          </button>
        </div>
      ) : null}
    </ApiPageContext.Provider>
  );
}

function StructPreviewOverlay({
  state,
  onMouseEnter,
  onMouseLeave,
  onClose,
  onJump,
}: {
  state: PreviewPopoverState;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  onClose: () => void;
  onJump: () => void;
}) {
  if (typeof document === 'undefined') return null;

  const { struct, anchorRect } = state;
  const viewportW = window.innerWidth;
  const viewportH = window.innerHeight;
  const cardWidth = Math.min(440, viewportW - 24);
  const left = Math.max(
    12,
    Math.min(anchorRect.left, viewportW - cardWidth - 12),
  );
  const spaceBelow = viewportH - anchorRect.bottom;
  const showAbove = spaceBelow < 260 && anchorRect.top > 280;
  const top = showAbove
    ? Math.max(12, anchorRect.top - 8)
    : Math.min(viewportH - 80, anchorRect.bottom + 8);

  return createPortal(
    <div
      role="dialog"
      aria-label={`${struct.name} 类型预览`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={{
        position: 'fixed',
        left,
        top,
        width: cardWidth,
        transform: showAbove ? 'translateY(-100%)' : undefined,
      }}
      className="z-50 flex max-h-80 flex-col overflow-hidden rounded-xl border border-fd-border bg-fd-popover text-fd-popover-foreground shadow-xl"
    >
      <div className="flex items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-3 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className="rounded bg-fd-primary/10 px-1.5 py-0.5 font-mono text-[11px] font-medium text-fd-primary">
            {KIND_BADGE_LABELS[struct.kind]}
          </span>
          <code className="truncate font-mono text-xs font-semibold text-fd-foreground">
            {struct.name}
          </code>
          <span className="shrink-0 text-[11px] text-fd-muted-foreground">
            {struct.fields.length} 项
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onJump}
            className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-fd-primary/10 px-2 py-0.5 text-[11px] font-medium text-fd-primary outline-none transition-colors hover:bg-fd-primary/20 focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <span>跳转定义</span>
            <ArrowDownRight className="size-3" />
          </button>
          <button
            type="button"
            aria-label="关闭预览"
            onClick={onClose}
            className="cursor-pointer rounded-md p-1 text-fd-muted-foreground outline-none hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>

      {struct.summary ? (
        <div className="border-b border-fd-border/60 px-3 py-1.5 text-xs leading-relaxed text-fd-muted-foreground">
          {struct.summary}
        </div>
      ) : null}

      <div className="divide-y divide-fd-border/50 overflow-y-auto px-3 py-1 text-xs">
        {struct.fields.map((f) => (
          <div
            key={f.name}
            className="grid grid-cols-[minmax(0,7.5rem)_minmax(0,1fr)] items-baseline gap-x-2.5 py-1.5"
          >
            <div className="min-w-0">
              <code className="font-mono text-[11px] font-medium text-fd-primary break-all">
                {f.name}
                {f.required === false ? '?' : ''}
              </code>
              <div className="truncate font-mono text-[10px] text-fd-muted-foreground">
                {f.type}
              </div>
            </div>
            <div className="leading-relaxed text-fd-foreground/90">
              {f.description || '无补充说明'}
            </div>
          </div>
        ))}
      </div>
    </div>,
    document.body,
  );
}

/**
 * Renders a C++ / TS type expression where known structs/enums become interactive:
 * - Same-page struct/enum: hover opens an inline field preview popover, click jumps smoothly with a Return pill.
 * - Cross-page core type: links directly to its documentation anchor with a summary tooltip.
 */
export function InteractiveTypeExpression({
  type,
  href,
  sourceLabel,
  excludeTypeName,
  className,
}: {
  type: ReactNode;
  href?: string;
  sourceLabel?: string;
  excludeTypeName?: string;
  className?: string;
}) {
  const ctx = useApiPageContext();
  const pathname = usePathname();
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current !== null) {
        window.clearTimeout(hoverTimerRef.current);
      }
    };
  }, []);

  if (href) {
    return (
      <Link
        href={href}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'font-mono text-[0.8125rem] leading-5 text-fd-primary underline decoration-fd-primary/40 underline-offset-4 hover:decoration-fd-primary break-words',
          className,
        )}
      >
        {type}
      </Link>
    );
  }

  if (typeof type !== 'string') {
    return (
      <span
        className={cn(
          'font-mono text-[0.8125rem] leading-5 text-fd-muted-foreground break-words',
          className,
        )}
      >
        {type}
      </span>
    );
  }

  const tokens = tokenizeTypeString(type);

  return (
    <span
      className={cn(
        'font-mono text-[0.8125rem] leading-5 text-fd-muted-foreground break-words',
        className,
      )}
    >
      {tokens.map((seg, idx) => {
        if (seg.kind === 'plain' || seg.value === excludeTypeName) {
          return <span key={idx}>{seg.value}</span>;
        }

        const localStruct = ctx?.getSamePageStruct(seg.value);
        if (localStruct && ctx) {
          return (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                ctx.jumpToAnchor(localStruct.id, sourceLabel);
              }}
              onMouseEnter={(e) => {
                const target = e.currentTarget;
                if (hoverTimerRef.current !== null) {
                  window.clearTimeout(hoverTimerRef.current);
                }
                ctx.cancelClosePreview();
                hoverTimerRef.current = window.setTimeout(() => {
                  ctx.openStructPreview(
                    localStruct,
                    target.getBoundingClientRect(),
                    sourceLabel,
                  );
                }, 140);
              }}
              onMouseLeave={() => {
                if (hoverTimerRef.current !== null) {
                  window.clearTimeout(hoverTimerRef.current);
                  hoverTimerRef.current = null;
                }
                ctx.scheduleClosePreview();
              }}
              title={`悬停预览 ${localStruct.name} 字段，点击跳转至定义`}
              className="cursor-pointer rounded-xs border-b border-dashed border-fd-primary/65 px-0.5 font-medium text-fd-primary outline-none transition-colors hover:border-fd-primary hover:bg-fd-primary/10 focus-visible:ring-2 focus-visible:ring-fd-ring"
            >
              {seg.value}
            </button>
          );
        }

        const globalType = Object.hasOwn(GLOBAL_TYPE_REGISTRY, seg.value)
          ? GLOBAL_TYPE_REGISTRY[seg.value]
          : undefined;
        if (globalType) {
          const [targetPath] = globalType.href.split('#');
          if (targetPath === pathname) {
            // Same page fallback before mount or non-registered anchor
            const hashPart = globalType.href.split('#')[1];
            if (hashPart && ctx) {
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    ctx.jumpToAnchor(hashPart, sourceLabel);
                  }}
                  title={globalType.summary}
                  className="cursor-pointer rounded-xs border-b border-dashed border-fd-primary/60 px-0.5 font-medium text-fd-primary outline-none hover:bg-fd-primary/10 focus-visible:ring-2 focus-visible:ring-fd-ring"
                >
                  {seg.value}
                </button>
              );
            }
          }
          return (
            <Link
              key={idx}
              href={globalType.href}
              onClick={(e) => e.stopPropagation()}
              title={`${globalType.module}：${globalType.summary}`}
              className="rounded-xs text-fd-foreground/90 underline decoration-dotted decoration-fd-muted-foreground/70 underline-offset-4 transition-colors hover:text-fd-primary hover:decoration-fd-primary"
            >
              {seg.value}
            </Link>
          );
        }

        return <span key={idx}>{seg.value}</span>;
      })}
    </span>
  );
}
