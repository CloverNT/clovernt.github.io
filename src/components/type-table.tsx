'use client';

import { type ComponentProps, type ReactNode, useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Link from 'fumadocs-core/link';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from 'fumadocs-ui/components/ui/collapsible';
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

function renderType(type: ReactNode, href?: string) {
  const content = (
    <span className="font-mono text-[0.8125rem] leading-5 text-fd-muted-foreground break-words">
      {type}
    </span>
  );

  if (!href) return content;

  return (
    <Link
      href={href}
      className="underline decoration-fd-muted-foreground/50 underline-offset-4 hover:text-fd-foreground"
      onClick={(e) => e.stopPropagation()}
    >
      {content}
    </Link>
  );
}

function RowCells({
  name,
  type,
  typeDescriptionLink,
  required,
  deprecated,
  indicator,
}: {
  name: string;
  type: ReactNode;
  typeDescriptionLink?: string;
  required?: boolean;
  deprecated?: boolean;
  indicator: ReactNode;
}) {
  return (
    <>
      <div className="min-w-0">
        <code
          className={cn(
            'font-mono text-[0.8125rem] leading-5 font-medium text-fd-primary break-words',
            deprecated && 'text-fd-primary/50 line-through',
          )}
        >
          {name}
          {required === false ? (
            <span className="text-fd-muted-foreground">?</span>
          ) : null}
        </code>
        <div className="mt-0.5 @md:hidden">
          {renderType(type, typeDescriptionLink)}
        </div>
      </div>
      <div className="hidden min-w-0 @md:block">
        {renderType(type, typeDescriptionLink)}
      </div>
      <div className="flex h-5 items-center justify-end">{indicator}</div>
    </>
  );
}

function TypeTableItem({
  parentId,
  name,
  item,
}: {
  parentId?: string;
  name: string;
  item: TypeNode;
}) {
  const {
    parameters = [],
    description,
    required,
    deprecated,
    typeDescription,
    default: defaultValue,
    type,
    typeDescriptionLink,
    returns,
  } = item;

  const hasDetails = Boolean(
    description ||
      typeDescription ||
      defaultValue !== undefined ||
      parameters.length > 0 ||
      returns,
  );

  const [open, setOpen] = useState(false);
  const id = parentId ? `${parentId}-${name}` : undefined;

  useEffect(() => {
    if (!id || !hasDetails) return;
    const syncFromHash = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1));
      if (hash && id === hash) {
        setOpen(true);
      }
    };
    const frame = window.requestAnimationFrame(syncFromHash);
    window.addEventListener('hashchange', syncFromHash);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('hashchange', syncFromHash);
    };
  }, [id, hasDetails]);

  if (!hasDetails) {
    return (
      <div
        id={id}
        className="grid scroll-m-20 grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-x-4 rounded-xl border border-transparent px-3 py-2 @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_1.25rem]"
      >
        <RowCells
          name={name}
          type={type}
          typeDescriptionLink={typeDescriptionLink}
          required={required}
          deprecated={deprecated}
          indicator={<span className="size-4 shrink-0" aria-hidden />}
        />
      </div>
    );
  }

  return (
    <Collapsible
      id={id}
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen && id) {
          window.history.replaceState(null, '', `#${id}`);
        }
        setOpen(nextOpen);
      }}
      className={cn(
        'scroll-m-20 overflow-hidden rounded-xl border transition-colors',
        open
          ? 'border-fd-border bg-fd-background shadow-xs not-last:mb-1.5'
          : 'border-transparent',
      )}
    >
      <CollapsibleTrigger className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_1.25rem] items-start gap-x-4 px-3 py-2 text-start transition-colors hover:bg-fd-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-fd-ring @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_1.25rem]">
        <RowCells
          name={name}
          type={type}
          typeDescriptionLink={typeDescriptionLink}
          required={required}
          deprecated={deprecated}
          indicator={
            <ChevronDown
              className={cn(
                'size-4 shrink-0 text-fd-muted-foreground transition-transform duration-200',
                open && 'rotate-180',
              )}
            />
          }
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="flex flex-col gap-3 border-t border-fd-border px-3 py-3 text-sm">
          {description ? (
            <div className="leading-relaxed text-fd-foreground/90">
              {description}
            </div>
          ) : null}
          {typeDescription ||
          defaultValue !== undefined ||
          parameters.length > 0 ||
          returns ? (
            <div className="grid grid-cols-1 gap-x-4 gap-y-2.5 @sm:grid-cols-[5.5rem_minmax(0,1fr)]">
              {typeDescription ? (
                <>
                  <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                    类型
                  </div>
                  <div className="font-mono text-xs leading-5 text-fd-foreground break-words">
                    {typeDescription}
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
              {parameters.length > 0 ? (
                <>
                  <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                    参数
                  </div>
                  <div className="flex flex-col gap-1.5">
                    {parameters.map((param) => (
                      <div
                        key={param.name}
                        className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5"
                      >
                        <code className="font-mono text-xs font-medium text-fd-primary">
                          {param.name}
                        </code>
                        <span className="text-fd-muted-foreground">—</span>
                        <span className="text-fd-foreground/90">
                          {param.description}
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              ) : null}
              {returns ? (
                <>
                  <div className="text-xs font-medium text-fd-muted-foreground @sm:py-0.5">
                    返回值
                  </div>
                  <div className="leading-relaxed text-fd-foreground/90">
                    {returns}
                  </div>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function TypeTable({
  id,
  type,
  className,
  ...props
}: {
  type: Record<string, TypeNode>;
} & ComponentProps<'div'>) {
  return (
    <div
      id={id}
      className={cn(
        'not-prose @container my-6 flex flex-col overflow-hidden rounded-2xl border border-fd-border bg-fd-card p-1 text-sm text-fd-card-foreground',
        className,
      )}
      {...props}
    >
      <div className="grid grid-cols-[minmax(0,1fr)_1.25rem] items-center gap-x-4 border-b border-fd-border/60 px-3 py-1.5 text-xs font-medium text-fd-muted-foreground @md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_1.25rem]">
        <span>名称</span>
        <span className="hidden @md:block">类型</span>
        <span aria-hidden />
      </div>
      <div className="mt-1 flex flex-col">
        {Object.entries(type).map(([key, value]) => (
          <TypeTableItem key={key} parentId={id} name={key} item={value} />
        ))}
      </div>
    </div>
  );
}
