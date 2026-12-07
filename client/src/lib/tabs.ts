import type { KeyboardEvent } from "react";

/**
 * Arrow-key movement for a role="tablist" (WAI-ARIA tabs, automatic
 * activation): Left/Right wrap, Home/End jump. Focus follows selection.
 */
export function onTabListKeyDown<T extends string>(
  e: KeyboardEvent<HTMLElement>,
  ids: readonly T[],
  active: T,
  onChange: (id: T) => void,
  tabId: (id: T) => string
) {
  const i = ids.indexOf(active);
  let next: number | null = null;
  if (e.key === "ArrowRight") next = (i + 1) % ids.length;
  else if (e.key === "ArrowLeft") next = (i - 1 + ids.length) % ids.length;
  else if (e.key === "Home") next = 0;
  else if (e.key === "End") next = ids.length - 1;
  if (next === null) return;
  e.preventDefault();
  onChange(ids[next]);
  document.getElementById(tabId(ids[next]))?.focus();
}
