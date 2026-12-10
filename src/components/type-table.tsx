'use client';

import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Check, ChevronDown, Hash, Search, X } from 'lucide-react';
import {
  extractHeadingText,
  findEnclosingH2,
  formatSectionPillTitle,
  InteractiveTypeExpression,
  type RegisteredFieldPreview,
  type RegisteredSymbolItem,
  useApiPageContext,
} from '@/components/api-reference-context';
import type { ApiTypeKind } from '@/lib/api-type-registry';
import { cn } from '@/lib/cn';

export interface ParameterNode {
  name: string;
  description: ReactNode;
}

export interface TypeNode {
  description?: ReactNode;
  type: ReactNode;
  typeDescription?: ReactNode;
  typeDescriptionLink?: string;
  default?: ReactNode;
  required?: boolean;
  deprecated?: boolean;
  parameters?: ParameterNode[];
  returns?: ReactNode;
}

export interface TypeTableProps extends ComponentProps<'div'> {
  type: Record<string, TypeNode>;
  title?: string;
  kind?: 'auto' | 'methods' | 'fields' | 'struct' | 'enum';
  structName?: string;
  summary?: string;
}

function nodeToPlainText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') {
    return '';
  }
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeToPlainText).join(' ');
  }
  return '';
}

function sanitizeAnchorPart(raw: string): string {
  const base = raw.split('(')[0]?.trim() ?? raw.trim();
  return base.replace(/[^A-Za-z0-9_\u4e00-\u9fff:-]+/g, '-').replace(/^-|-$/g, '');
}

function splitMethodSignature(raw: string): { head: string; paramsPart: string } {
  const parenIdx = raw.indexOf('(');
  if (parenIdx <= 0) {
    return { head: raw, paramsPart: '' };
  }
  return {
    head: raw.slice(0, parenIdx),
    paramsPart: raw.slice(parenIdx),
  };
}

function parseDualSignatures(
  raw: ReactNode,
): Array<{ lang?: string; code: string }> | null {
  if (typeof raw !== 'string') return null;
  const lines = raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return null;

  return lines.map((line) => {
    const m = /^(C\+\+|TS|JS|C):\s*(.+)$/.exec(line);
    if (m) {
      return { lang: m[1], code: m[2] };
    }
    return { code: line };
  });
}

function AnchorCopyButton({ anchorId }: { anchorId?: string }) {
  const [copied, setCopied] = useState(false);

  if (!anchorId) return null;

  return (
    <button
      type="button"
      aria-label="复制锚点链接"
      title="复制此项链接"
      onClick={(e) => {
        e.stopPropagation();
        if (typeof window === 'undefined') return;
        const url = `${window.location.origin}${window.location.pathname}#${encodeURIComponent(anchorId)}`;
        window.history.replaceState(null, '', `#${encodeURIComponent(anchorId)}`);
        void navigator.clipboard?.writeText(url);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      }}
      className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-fd-muted-foreground/60 opacity-0 outline-none transition-opacity group-hover/row:opacity-100 hover:bg-fd-accent hover:text-fd-foreground focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-fd-ring"
    >
      {copied ? (
        <Check className="size-3 text-emerald-500" />
      ) : (
        <Hash className="size-3" />
      )}
    </button>
  );
}

function MethodItemCard({
  anchorId,
  signature,
  item,
  globalCompact,
  highlighted,
}: {
  anchorId: string;
  signature: string;
  item: TypeNode;
  globalCompact: boolean;
  highlighted: boolean;
}) {
  const {
    parameters = [],
    description,
    deprecated,
    typeDescription,
    default: defaultValue,
    type,
    typeDescriptionLink,
    returns,
  } = item;

  const hasExtraDetails = Boolean(
    typeDescription ||
      defaultValue !== undefined ||
      parameters.length > 0 ||
      returns,
  );

  const [manualOverride, setManualOverride] = useState<{
    forCompact: boolean;
    open: boolean;
  } | null>(null);
  const detailRef = useRef<HTMLDivElement | null>(null);

  const isExpanded = !hasExtraDetails
    ? false
    : manualOverride?.forCompact === globalCompact
      ? manualOverride.open
      : !globalCompact;

  // Auto-open when browser hash targets this item or browser Ctrl+F matches hidden="until-found"
  useEffect(() => {
    const syncHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (hash && hash === anchorId) {
        setManualOverride({ forCompact: globalCompact, open: true });
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, [anchorId, globalCompact]);

  useEffect(() => {
    const el = detailRef.current;
    if (!el) return;
    if (!isExpanded) {
      el.setAttribute('hidden', 'until-found');
    } else {
      el.removeAttribute('hidden');
    }
    const onBeforeMatch = () =>
      setManualOverride({ forCompact: globalCompact, open: true });
    el.addEventListener('beforematch', onBeforeMatch);
    return () => el.removeEventListener('beforematch', onBeforeMatch);
  }, [isExpanded, globalCompact]);

  const { head, paramsPart } = splitMethodSignature(signature);
  const parsedSigs = useMemo(
    () => parseDualSignatures(typeDescription),
    [typeDescription],
  );

  const descLines =
    typeof description === 'string' ? description.split('\n') : null;
  const primarySummary = descLines ? descLines[0] : description;
  const secondaryNotes =
    descLines && descLines.length > 1 ? descLines.slice(1).join('\n') : null;

  return (
    <div
      id={anchorId}
      className={cn(
        'group/row scroll-m-24 rounded-xl border bg-fd-background transition-all',
        highlighted
          ? 'border-fd-primary ring-2 ring-fd-primary/25'
          : 'border-fd-border/80 hover:border-fd-border',
      )}
    >
      <div
        onClick={() => {
          if (hasExtraDetails) {
            setManualOverride({ forCompact: globalCompact, open: !isExpanded });
          }
        }}
        className={cn(
          'flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 rounded-t-xl bg-fd-muted/30 px-3.5 py-2.5',
          !isExpanded && 'rounded-b-xl',
          hasExtraDetails && 'cursor-pointer hover:bg-fd-muted/50',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <code
            className={cn(
              'font-mono text-[0.84375rem] leading-5 break-all',
              deprecated && 'line-through opacity-60',
            )}
          >
            <span className="font-semibold text-fd-primary">{head}</span>
            {paramsPart ? (
              <span className="text-fd-foreground/80">{paramsPart}</span>
            ) : null}
          </code>
          {deprecated ? (
            <span className="shrink-0 rounded bg-fd-error/10 px-1.5 py-0.5 text-[10px] font-medium text-fd-error">
              已弃用
            </span>
          ) : null}
          <AnchorCopyButton anchorId={anchorId} />
        </div>

        <div className="flex items-center gap-2">
          <InteractiveTypeExpression
            type={type}
            href={typeDescriptionLink}
            sourceLabel={head}
            className="rounded-md bg-fd-background/90 px-2 py-0.5 text-xs ring-1 ring-fd-border/70"
          />
          {hasExtraDetails ? (
            <ChevronDown
              className={cn(
                'size-4 shrink-0 text-fd-muted-foreground transition-transform duration-150',
                isExpanded && 'rotate-180',
              )}
            />
          ) : null}
        </div>
      </div>

      {primarySummary ? (
        <div
          className={cn(
            'px-3.5 py-2.5 text-sm leading-relaxed text-fd-foreground/92',
            isExpanded && hasExtraDetails && 'border-b border-fd-border/60',
          )}
        >
          <div className="whitespace-pre-line">{primarySummary}</div>
          {secondaryNotes ? (
            <div className="mt-1.5 whitespace-pre-line text-[0.8125rem] leading-relaxed text-fd-muted-foreground">
              {secondaryNotes}
            </div>
          ) : null}
        </div>
      ) : null}

      {hasExtraDetails ? (
        <div
          ref={detailRef}
          className={cn(
            'px-3.5 py-3 text-sm',
            !isExpanded && 'hidden',
          )}
        >
          <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 @sm:grid-cols-[4.75rem_minmax(0,1fr)]">
            {typeDescription ? (
              <>
                <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                  完整签名
                </div>
                <div className="flex flex-col gap-1">
                  {parsedSigs ? (
                    parsedSigs.map((sig, idx) => (
                      <div
                        key={idx}
                        className="flex flex-wrap items-baseline gap-2 font-mono text-xs leading-5"
                      >
                        {sig.lang ? (
                          <span className="inline-block w-9 shrink-0 rounded bg-fd-muted px-1.5 py-0.25 text-center text-[10px] font-semibold text-fd-muted-foreground">
                            {sig.lang}
                          </span>
                        ) : null}
                        <InteractiveTypeExpression
                          type={sig.code}
                          sourceLabel={head}
                          className="text-xs text-fd-foreground"
                        />
                      </div>
                    ))
                  ) : (
                    <div className="font-mono text-xs leading-5 whitespace-pre-wrap text-fd-foreground break-words">
                      {typeDescription}
                    </div>
                  )}
                </div>
              </>
            ) : null}

            {parameters.length > 0 ? (
              <>
                <div className="text-xs font-medium text-fd-muted-foreground @sm:py-1">
                  参数
                </div>
                <div className="divide-y divide-fd-border/60 overflow-hidden rounded-lg border border-fd-border/70 bg-fd-muted/15">
                  {parameters.map((param) => (
                    <div
                      key={param.name}
                      className="grid grid-cols-1 gap-x-3 gap-y-1 px-3 py-2 text-[0.8125rem] @sm:grid-cols-[minmax(7rem,auto)_minmax(0,1fr)]"
                    >
                      <div>
                        <code className="font-mono text-xs font-semibold text-fd-primary break-all">
                          {param.name}
                        </code>
                      </div>
                      <div className="leading-relaxed whitespace-pre-line text-fd-foreground/90">
                        {param.description}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {defaultValue !== undefined ? (
              <>
                <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                  默认值
                </div>
                <div>
                  <code className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-xs text-fd-foreground">
                    {defaultValue}
                  </code>
                </div>
              </>
            ) : null}

            {returns ? (
              <>
                <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                  返回值
                </div>
                <div className="leading-relaxed whitespace-pre-line text-[0.8125rem] text-fd-foreground/90">
                  {typeof returns === 'string' ? (
                    <InteractiveTypeExpression
                      type={returns}
                      sourceLabel={head}
                      className="font-sans text-[0.8125rem] text-fd-foreground/90"
                    />
                  ) : (
                    returns
                  )}
                </div>
              </>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function TypeTable({
  id,
  type,
  title,
  kind = 'auto',
  structName,
  summary,
  className,
  ...props
}: TypeTableProps) {
  const reactId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctx = useApiPageContext();
  const [localFilter, setLocalFilter] = useState('');

  const entries = useMemo(() => Object.entries(type), [type]);

  const resolvedMode = useMemo<'methods' | 'fields'>(() => {
    if (kind === 'methods') return 'methods';
    if (
      kind === 'fields' ||
      kind === 'struct' ||
      kind === 'enum' ||
      id?.startsWith('struct-') ||
      id?.startsWith('enum-')
    ) {
      return 'fields';
    }
    const hasCallableShape = entries.some(
      ([key, item]) =>
        (item.parameters && item.parameters.length > 0) ||
        Boolean(item.returns) ||
        (Boolean(item.typeDescription) && key.includes('(')),
    );
    return hasCallableShape ? 'methods' : 'fields';
  }, [entries, kind, id]);

  const baseAnchorId = id ?? `api-group-${reactId}`;

  // Discover preceding heading for section quick-jump & automatic struct preview registration
  useEffect(() => {
    if (!ctx) return;
    const el = containerRef.current;
    let discoveredHeading = title ?? '';
    let discoveredSummary = summary ?? '';
    let discoveredCodeName = structName ?? '';

    if (el) {
      let cursor: Element | null = el.previousElementSibling;
      let steps = 0;
      while (cursor && steps < 4) {
        const tag = cursor.tagName;
        if (tag === 'P' && !discoveredSummary) {
          discoveredSummary = (cursor.textContent ?? '').trim();
        }
        if (tag === 'H2' || tag === 'H3' || tag === 'H4') {
          const cleanText = extractHeadingText(cursor);
          if (!discoveredHeading) {
            discoveredHeading = cleanText;
          }
          if (!discoveredCodeName) {
            const codeEl = cursor.querySelector(
              ':scope > a[data-card] code, code',
            );
            const candidate = (codeEl?.textContent ?? cleanText).trim();
            if (/^[A-Z][A-Za-z0-9_]*$/.test(candidate)) {
              discoveredCodeName = candidate;
            }
          }
          break;
        }
        cursor = cursor.previousElementSibling;
        steps += 1;
      }
    }

    const enclosingH2 = el ? findEnclosingH2(el) : null;

    const symbols: RegisteredSymbolItem[] = entries.map(([name, item]) => {
      const itemAnchor = `${baseAnchorId}-${sanitizeAnchorPart(name)}`;
      const descText = nodeToPlainText(item.description);
      const typeText = nodeToPlainText(item.type);
      const paramText = (item.parameters ?? [])
        .map((p) => `${p.name} ${nodeToPlainText(p.description)}`)
        .join(' ');
      const retText = nodeToPlainText(item.returns);

      return {
        id: itemAnchor,
        name: discoveredCodeName && resolvedMode === 'fields'
          ? `${discoveredCodeName}.${name}`
          : name.split('(')[0]?.trim() || name,
        signature: name,
        kind:
          resolvedMode === 'methods'
            ? 'method'
            : kind === 'enum'
              ? 'enum'
              : 'property',
        sectionTitle: discoveredHeading || undefined,
        summary: descText.split('\n')[0] ?? '',
        searchText:
          `${discoveredCodeName} ${discoveredHeading} ${name} ${typeText} ${descText} ${paramText} ${retText}`.toLowerCase(),
      };
    });

    // If this table represents a named C++/TS struct or enum, also add a struct symbol & register its field preview
    let unregisterStruct: (() => void) | undefined;
    const isNamedType =
      resolvedMode === 'fields' &&
      Boolean(discoveredCodeName) &&
      /^[A-Z][A-Za-z0-9_]*$/.test(discoveredCodeName);

    if (isNamedType) {
      const inferredKind: ApiTypeKind =
        kind === 'enum' ||
        (id && id.includes('enum')) ||
        discoveredSummary.includes('枚举')
          ? 'enum'
          : 'struct';

      const previewFields: RegisteredFieldPreview[] = entries.map(
        ([fname, fitem]) => ({
          name: fname,
          type: nodeToPlainText(fitem.type),
          description: nodeToPlainText(fitem.description),
          required: fitem.required,
          defaultValue:
            fitem.default !== undefined
              ? nodeToPlainText(fitem.default)
              : undefined,
        }),
      );

      unregisterStruct = ctx.registerStruct(reactId, {
        id: baseAnchorId,
        name: discoveredCodeName,
        kind: inferredKind,
        summary: discoveredSummary || undefined,
        fields: previewFields,
      });

      symbols.unshift({
        id: baseAnchorId,
        name: discoveredCodeName,
        signature: discoveredCodeName,
        kind: inferredKind === 'enum' ? 'enum' : 'struct',
        sectionTitle: discoveredHeading || undefined,
        summary: discoveredSummary,
        searchText:
          `${discoveredCodeName} ${discoveredSummary} ${previewFields.map((f) => `${f.name} ${f.type} ${f.description}`).join(' ')}`.toLowerCase(),
      });
    }

    const sectionAnchor = enclosingH2?.id ?? baseAnchorId;
    const sectionLabel =
      enclosingH2?.title ??
      (discoveredHeading ? formatSectionPillTitle(discoveredHeading) : '');

    const sectionInfo = sectionLabel
      ? {
          groupId: reactId,
          anchorId: sectionAnchor,
          title: sectionLabel,
          kind: isNamedType ? ('structs' as const) : resolvedMode,
          count: isNamedType ? 1 : entries.length,
        }
      : null;

    const unregisterGroup = ctx.registerGroup(reactId, sectionInfo, symbols);

    return () => {
      unregisterGroup();
      unregisterStruct?.();
    };
  }, [
    ctx,
    reactId,
    baseAnchorId,
    id,
    title,
    structName,
    summary,
    kind,
    resolvedMode,
    entries,
  ]);

  const activeQuery = (localFilter.trim() || ctx?.normalizedQuery || '').toLowerCase();

  const filteredEntries = useMemo(() => {
    if (!activeQuery) return entries;
    // If page-level query matches the struct's own name or title, keep all rows visible unless localFilter is set
    if (
      !localFilter.trim() &&
      ((structName && structName.toLowerCase().includes(activeQuery)) ||
        (id && id.toLowerCase().replace(/-/g, '').includes(activeQuery.replace(/_/g, ''))))
    ) {
      return entries;
    }

    return entries.filter(([name, item]) => {
      const haystack = [
        name,
        nodeToPlainText(item.type),
        nodeToPlainText(item.typeDescription),
        nodeToPlainText(item.description),
        nodeToPlainText(item.returns),
        ...(item.parameters ?? []).map(
          (p) => `${p.name} ${nodeToPlainText(p.description)}`,
        ),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(activeQuery);
    });
  }, [entries, activeQuery, localFilter, structName, id]);

  if (ctx?.normalizedQuery && !localFilter.trim() && filteredEntries.length === 0) {
    return (
      <div
        ref={containerRef}
        id={baseAnchorId}
        className="hidden"
        aria-hidden
      />
    );
  }

  if (resolvedMode === 'methods') {
    return (
      <div
        ref={containerRef}
        id={baseAnchorId}
        className={cn(
          'not-prose @container my-5 flex flex-col gap-3 text-sm',
          className,
        )}
        {...props}
      >
        {filteredEntries.map(([name, item]) => {
          const itemAnchor = `${baseAnchorId}-${sanitizeAnchorPart(name)}`;
          return (
            <MethodItemCard
              key={name}
              anchorId={itemAnchor}
              signature={name}
              item={item}
              globalCompact={ctx?.density === 'compact'}
              highlighted={ctx?.highlightedId === itemAnchor}
            />
          );
        })}
      </div>
    );
  }

  const showInlineFieldFilter = entries.length >= 10;
  const isTableHighlighted = ctx?.highlightedId === baseAnchorId;

  return (
    <div
      ref={containerRef}
      id={baseAnchorId}
      className={cn(
        'not-prose @container my-5 overflow-hidden rounded-2xl border bg-fd-card text-sm text-fd-card-foreground transition-all',
        isTableHighlighted
          ? 'border-fd-primary ring-2 ring-fd-primary/25'
          : 'border-fd-border',
        className,
      )}
      {...props}
    >
      {showInlineFieldFilter || title ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border/70 bg-fd-muted/35 px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs text-fd-muted-foreground">
            {title ? (
              <span className="font-medium text-fd-foreground">{title}</span>
            ) : null}
            <span>共 {entries.length} 项</span>
          </div>
          {showInlineFieldFilter ? (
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
      ) : null}

      <div className="hidden grid-cols-[minmax(8.5rem,1.35fr)_minmax(8.5rem,1.35fr)_minmax(14rem,2.6fr)] items-center gap-x-4 border-b border-fd-border/60 bg-fd-muted/20 px-3.5 py-2 text-xs font-medium text-fd-muted-foreground @xl:grid">
        <span>名称</span>
        <span>类型</span>
        <span>说明</span>
      </div>

      <div className="divide-y divide-fd-border/60">
        {filteredEntries.length === 0 ? (
          <div className="px-4 py-6 text-center text-xs text-fd-muted-foreground">
            无匹配字段
          </div>
        ) : (
          filteredEntries.map(([name, item]) => {
            const itemAnchor = `${baseAnchorId}-${sanitizeAnchorPart(name)}`;
            const isRowHighlighted = ctx?.highlightedId === itemAnchor;

            return (
              <div
                key={name}
                id={itemAnchor}
                className={cn(
                  'group/row grid scroll-m-24 grid-cols-1 items-baseline gap-x-4 gap-y-1.5 px-3.5 py-2.5 transition-colors hover:bg-fd-accent/30 @xl:grid-cols-[minmax(8.5rem,1.35fr)_minmax(8.5rem,1.35fr)_minmax(14rem,2.6fr)]',
                  isRowHighlighted && 'bg-fd-primary/8',
                )}
              >
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <code
                    className={cn(
                      'font-mono text-[0.8125rem] leading-5 font-semibold text-fd-primary break-words',
                      item.deprecated && 'line-through opacity-60',
                    )}
                  >
                    {name}
                    {item.required === false ? (
                      <span className="text-fd-muted-foreground">?</span>
                    ) : null}
                  </code>
                  {item.required === true ? (
                    <span className="rounded bg-fd-primary/10 px-1.5 py-0.25 text-[10px] font-medium text-fd-primary">
                      必填
                    </span>
                  ) : null}
                  {item.deprecated ? (
                    <span className="rounded bg-fd-error/10 px-1.5 py-0.25 text-[10px] font-medium text-fd-error">
                      已弃用
                    </span>
                  ) : null}
                  <AnchorCopyButton anchorId={itemAnchor} />
                </div>

                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <InteractiveTypeExpression
                    type={item.type}
                    href={item.typeDescriptionLink}
                    sourceLabel={name}
                    excludeTypeName={structName}
                  />
                  {item.default !== undefined ? (
                    <span className="inline-flex items-center gap-1 rounded bg-fd-muted px-1.5 py-0.5 text-[11px] text-fd-muted-foreground">
                      <span>默认:</span>
                      <code className="font-mono text-fd-foreground">
                        {item.default}
                      </code>
                    </span>
                  ) : null}
                </div>

                <div className="min-w-0 text-[0.8125rem] leading-relaxed whitespace-pre-line text-fd-foreground/90">
                  {item.description ?? (
                    <span className="text-fd-muted-foreground/50">无附加说明</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
