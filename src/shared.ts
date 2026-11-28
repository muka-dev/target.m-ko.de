// Helpers shared by all targets. Everything a target answers is a fixed string built in code:
// no database, no LLM, no shell, no file access, no outgoing requests.

export interface Res {
  status: number;
  headers: Record<string, string>;
  setCookies: string[];
  body: string;
}

export interface Req {
  method: string;
  /** Path plus query, e.g. "/auth/v1/token?grant_type=password". */
  url: string;
  body: string;
  /** Value of the Origin request header, '' if absent. */
  origin: string;
}

/** A target: `origin` is its public https URL, e.g. https://target.m-ko.de. */
export type Target = (req: Req, origin: string) => Res;

const b64 = (o: object) => Buffer.from(JSON.stringify(o)).toString('base64url');

/** JWT-shaped fake token. The signature is filler, so it is valid nowhere. */
export const fakeJwt = (payload: object) => `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64(payload)}.${'FAKE'.repeat(11)}`;

export const res = (status: number, type: string, body: string, headers: Record<string, string> = {}, setCookies: string[] = []): Res => ({
  status,
  headers: { 'content-type': type, ...headers },
  setCookies,
  body,
});
