// Host → target. BASE_DOMAIN (target.m-ko.de) serves "vuln"; <name>.BASE_DOMAIN serves the others.
import type { Req, Res, Target } from './shared.ts';
import { vuln } from './targets/vuln.ts';
import { next } from './targets/next.ts';
import { clean } from './targets/clean.ts';

export const TARGETS: Record<string, Target> = { vuln, next, clean };

/** Name of the target for a Host header, or null if the host is not ours. */
export function targetFor(host: string, base: string): string | null {
  const h = host.toLowerCase().replace(/:\d+$/, '');
  if (h === base || h === `vuln.${base}`) return 'vuln';
  const sub = h.endsWith(`.${base}`) ? h.slice(0, -base.length - 1) : '';
  return sub in TARGETS ? sub : null;
}

export function handle(host: string, base: string, req: Req): Res {
  const name = targetFor(host, base);
  if (!name) return { status: 421, headers: { 'content-type': 'text/plain' }, setCookies: [], body: 'unknown host' };
  const origin = `https://${name === 'vuln' ? base : `${name}.${base}`}`;
  return TARGETS[name]!(req, origin);
}

export type { Req, Res, Target };
