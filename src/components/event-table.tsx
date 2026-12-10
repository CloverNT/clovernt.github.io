'use client';

import {
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Check, Copy, Lock, ShieldAlert } from 'lucide-react';
import {
  extractHeadingText,
  findEnclosingH2,
  formatSectionPillTitle,
  InteractiveTypeExpression,
  type RegisteredSymbolItem,
  useApiPageContext,
} from '@/components/api-reference-context';
import { cn } from '@/lib/cn';

export interface EventItemNode {
  cppTopic?: string;
  payload: string;
  mutable?: boolean;
  cancellable?: boolean;
  guard?: 'packet' | 'credential';
  description: ReactNode;
}

export interface EventTableProps {
  id?: string;
  title?: string;
  events: Record<string, EventItemNode>;
  className?: string;
}

function nodeToText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(nodeToText).join(' ');
  }
  return '';
}

function sanitizeEventId(base: string, topic: string): string {
  return `${base}-${topic.replace(/[^A-Za-z0-9_-]+/g, '-')}`;
}

function CopyTopicButton({ topic }: { topic: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      title={`复制事件名 "${topic}"`}
      aria-label={`复制事件名 ${topic}`}
      onClick={(e) => {
        e.stopPropagation();
        void navigator.clipboard?.writeText(topic);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1400);
      }}
      className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded text-fd-muted-foreground/70 outline-none hover:bg-fd-accent hover:text-fd-foreground focus-visible:ring-2 focus-visible:ring-fd-ring"
    >
      {copied ? (
        <Check className="size-3 text-emerald-500" />
      ) : (
        <Copy className="size-3" />
      )}
    </button>
  );
}

export function EventTable({
  id,
  title,
  events,
  className,
}: EventTableProps) {
  const reactId = useId().replace(/:/g, '');
  const containerRef = useRef<HTMLDivElement | null>(null);
  const ctx = useApiPageContext();
  const [capFilter, setCapFilter] = useState<'all' | 'cancellable' | 'mutable'>(
    'all',
  );

  const baseAnchorId = id ?? `events-${reactId}`;
  const entries = useMemo(() => Object.entries(events), [events]);

  const hasCancellable = useMemo(
    () => entries.some(([, ev]) => Boolean(ev.cancellable)),
    [entries],
  );
  const hasMutable = useMemo(
    () => entries.some(([, ev]) => Boolean(ev.mutable)),
    [entries],
  );

  useEffect(() => {
    if (!ctx) return;
    let sectionTitle = title ?? '';
    let headingId = baseAnchorId;
    const el = containerRef.current;

    const enclosingH2 = el ? findEnclosingH2(el) : null;
    if (el && !sectionTitle) {
      if (enclosingH2) {
        sectionTitle = enclosingH2.title;
        headingId = enclosingH2.id;
      } else {
        let cur: Element | null = el.previousElementSibling;
        let steps = 0;
        while (cur && steps < 4) {
          if (cur.tagName === 'H2' || cur.tagName === 'H3') {
            sectionTitle = formatSectionPillTitle(extractHeadingText(cur));
            if (cur.id) headingId = cur.id;
            break;
          }
          cur = cur.previousElementSibling;
          steps += 1;
        }
      }
    }

    const symbols: RegisteredSymbolItem[] = entries.map(([topic, ev]) => {
      const desc = nodeToText(ev.description);
      return {
        id: sanitizeEventId(baseAnchorId, topic),
        name: topic,
        signature: topic,
        kind: 'event',
        sectionTitle: sectionTitle || undefined,
        summary: desc.split('\n')[0] ?? '',
        searchText: `${topic} ${ev.cppTopic ?? ''} ${ev.payload} ${desc} ${
          ev.cancellable ? '可拦截取消 cancellable' : ''
        } ${ev.mutable ? '可修改 mutable' : ''}`.toLowerCase(),
      };
    });

    return ctx.registerGroup(
      reactId,
      sectionTitle
        ? {
            groupId: reactId,
            anchorId: headingId,
            title: formatSectionPillTitle(sectionTitle),
            kind: 'events',
            count: entries.length,
          }
        : null,
      symbols,
    );
  }, [ctx, reactId, baseAnchorId, title, entries]);

  const filteredEntries = useMemo(() => {
    const q = ctx?.normalizedQuery ?? '';
    return entries.filter(([topic, ev]) => {
      if (capFilter === 'cancellable' && !ev.cancellable) return false;
      if (capFilter === 'mutable' && !ev.mutable) return false;
      if (!q) return true;
      const haystack = `${topic} ${ev.cppTopic ?? ''} ${ev.payload} ${nodeToText(
        ev.description,
      )}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [entries, capFilter, ctx?.normalizedQuery]);

  if (ctx?.normalizedQuery && filteredEntries.length === 0) {
    return (
      <div
        ref={containerRef}
        id={baseAnchorId}
        className="hidden"
        aria-hidden
      />
    );
  }

  return (
    <div
      ref={containerRef}
      id={baseAnchorId}
      className={cn(
        'not-prose @container my-5 overflow-hidden rounded-2xl border border-fd-border bg-fd-card text-sm text-fd-card-foreground',
        className,
      )}
    >
      {hasCancellable || hasMutable || title ? (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border/70 bg-fd-muted/35 px-4 py-2">
          <div className="flex items-center gap-2 text-xs text-fd-muted-foreground">
            {title ? (
              <span className="font-medium text-fd-foreground">{title}</span>
            ) : null}
            <span>共 {entries.length} 个事件</span>
          </div>

          {hasCancellable || hasMutable ? (
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={() => setCapFilter('all')}
                className={cn(
                  'cursor-pointer rounded-lg px-2 py-0.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring',
                  capFilter === 'all'
                    ? 'bg-fd-primary/12 text-fd-primary'
                    : 'text-fd-muted-foreground hover:text-fd-foreground',
                )}
              >
                全部
              </button>
              {hasCancellable ? (
                <button
                  type="button"
                  onClick={() => setCapFilter('cancellable')}
                  className={cn(
                    'cursor-pointer rounded-lg px-2 py-0.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring',
                    capFilter === 'cancellable'
                      ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      : 'text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  可拦截取消
                </button>
              ) : null}
              {hasMutable ? (
                <button
                  type="button"
                  onClick={() => setCapFilter('mutable')}
                  className={cn(
                    'cursor-pointer rounded-lg px-2 py-0.5 font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-fd-ring',
                    capFilter === 'mutable'
                      ? 'bg-sky-500/15 text-sky-600 dark:text-sky-400'
                      : 'text-fd-muted-foreground hover:text-fd-foreground',
                  )}
                >
                  可修改数据
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}

      <div className="divide-y divide-fd-border/65">
        {filteredEntries.map(([topic, ev]) => {
          const itemAnchor = sanitizeEventId(baseAnchorId, topic);
          const isHighlighted = ctx?.highlightedId === itemAnchor;

          return (
            <div
              key={topic}
              id={itemAnchor}
              className={cn(
                'flex scroll-m-24 flex-col gap-2 px-4 py-3 transition-colors hover:bg-fd-accent/25',
                isHighlighted && 'bg-fd-primary/8',
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <code className="font-mono text-[0.84375rem] font-semibold text-fd-primary">
                    {topic}
                  </code>
                  <CopyTopicButton topic={topic} />
                  {ev.cppTopic ? (
                    <code className="rounded bg-fd-muted px-1.5 py-0.5 font-mono text-[11px] text-fd-muted-foreground">
                      {ev.cppTopic}
                    </code>
                  ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  {ev.guard ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-fd-error/10 px-2 py-0.5 text-[11px] font-medium text-fd-error">
                      <Lock className="size-3" />
                      <span>
                        {ev.guard === 'packet'
                          ? '需解锁 Packet'
                          : '需解锁 Credential'}
                      </span>
                    </span>
                  ) : null}
                  {ev.mutable ? (
                    <span className="rounded-md bg-sky-500/12 px-2 py-0.5 text-[11px] font-medium text-sky-600 dark:text-sky-400">
                      可修改数据
                    </span>
                  ) : null}
                  {ev.cancellable ? (
                    <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/12 px-2 py-0.5 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                      <ShieldAlert className="size-3" />
                      <span>可拦截取消</span>
                    </span>
                  ) : null}
                  {!ev.mutable && !ev.cancellable ? (
                    <span className="rounded-md bg-fd-muted px-2 py-0.5 text-[11px] text-fd-muted-foreground">
                      只读
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 rounded-md border border-fd-border/80 bg-fd-background px-2 py-0.5 text-xs">
                    <span className="text-[11px] text-fd-muted-foreground">
                      数据:
                    </span>
                    <InteractiveTypeExpression
                      type={ev.payload}
                      sourceLabel={topic}
                      className="text-xs"
                    />
                  </span>
                </div>
              </div>

              <div className="text-[0.8125rem] leading-relaxed whitespace-pre-line text-fd-foreground/90">
                {ev.description}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
