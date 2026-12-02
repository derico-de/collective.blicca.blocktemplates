/**
 * The templates come from the server's `@composite-block-templates` service
 * when the picker opens, not at install, so no editor waits for them. The
 * request rides the session cookie of the same-origin editor page.
 */
import config from '@plone/registry';

import type { TemplateRecord } from './data';

export const TEMPLATES_SERVICE = '@composite-block-templates';

type FetchLike = (
  input: string,
  init?: { headers?: Record<string, string>; credentials?: 'same-origin' },
) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>;

export const siteUrl = () =>
  String((config as any).settings?.apiPath ?? '').replace(/\/+$/, '');

export async function fetchTemplates(
  fetchImpl: FetchLike = (input, init) => fetch(input, init),
): Promise<TemplateRecord[]> {
  const response = await fetchImpl(`${siteUrl()}/${TEMPLATES_SERVICE}`, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
  });
  if (!response.ok) throw new Error(`${TEMPLATES_SERVICE} answered ${response.status}`);
  const body = (await response.json()) as { items?: unknown } | null;
  return Array.isArray(body?.items) ? (body.items as TemplateRecord[]) : [];
}
