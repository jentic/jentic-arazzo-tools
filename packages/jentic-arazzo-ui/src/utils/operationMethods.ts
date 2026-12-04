import type { CSSProperties } from 'react';

/** badge colors per upper-case HTTP method */
const HTTP_METHOD_COLORS: Record<string, { background: string; color: string }> =
  Object.fromEntries(
    ['get', 'post', 'put', 'patch', 'delete'].map((m) => [
      m.toUpperCase(),
      { background: `var(--arazzo-badge-${m}-bg)`, color: `var(--arazzo-badge-${m}-fg)` },
    ]),
  );

/** inline style of the HTTP method pill shown next to a step in the diagram and docs views */
export function renderMethodBadgeStyle(method: string): CSSProperties {
  const { background, color } = HTTP_METHOD_COLORS[method] ?? {
    background: 'var(--arazzo-badge-other-bg)',
    color: 'var(--arazzo-badge-other-fg)',
  };
  return {
    marginLeft: 'auto',
    fontSize: '10px',
    fontWeight: 700,
    padding: '1px 6px',
    borderRadius: '3px',
    background,
    color,
  };
}
