import { Check, Minus } from 'lucide-react';

const SYSTEMS = [
  { key: 'windows', label: 'Windows' },
  { key: 'linux', label: 'Linux' },
  { key: 'macos', label: 'macOS' },
] as const;

const ARCHES = [
  { key: 'x64', label: 'x64' },
  { key: 'arm64', label: 'ARM64' },
] as const;

export type PlatformKey =
  `${(typeof SYSTEMS)[number]['key']}-${(typeof ARCHES)[number]['key']}`;

const ALL: PlatformKey[] = [
  'windows-x64',
  'windows-arm64',
  'linux-x64',
  'linux-arm64',
  'macos-x64',
  'macos-arm64',
];

export function PlatformMatrix({
  supported = ALL,
  caption,
}: {
  supported?: PlatformKey[];
  caption?: string;
}) {
  const set = new Set<string>(supported);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-2xl border border-fd-border bg-fd-card text-sm text-fd-card-foreground">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-fd-border bg-fd-muted/50 text-xs font-medium text-fd-muted-foreground">
            <th className="w-1/3 px-4 py-2.5 text-start font-medium">平台</th>
            {ARCHES.map((arch) => (
              <th
                key={arch.key}
                className="w-1/3 border-s border-fd-border px-4 py-2.5 text-start font-medium"
              >
                {arch.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-fd-border">
          {SYSTEMS.map((system) => (
            <tr
              key={system.key}
              className="transition-colors hover:bg-fd-accent/30"
            >
              <td className="px-4 py-2.5 font-medium text-fd-foreground">
                {system.label}
              </td>
              {ARCHES.map((arch) => {
                const ok = set.has(`${system.key}-${arch.key}`);

                return (
                  <td
                    key={arch.key}
                    className="border-s border-fd-border px-4 py-2.5"
                  >
                    {ok ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-fd-success">
                        <Check className="size-4 shrink-0" />
                        <span>支持</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-fd-muted-foreground">
                        <Minus className="size-4 shrink-0" />
                        <span>暂无</span>
                      </span>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {caption ? (
        <div className="border-t border-fd-border bg-fd-muted/30 px-4 py-2 text-xs text-fd-muted-foreground">
          {caption}
        </div>
      ) : null}
    </div>
  );
}
