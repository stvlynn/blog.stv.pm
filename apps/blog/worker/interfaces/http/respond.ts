/** The API's envelope (docs/backend/api-conventions.md). */
export const ok = (data: unknown, status = 200, headers: HeadersInit = {}) =>
  Response.json({ success: true, data, error: null }, { status, headers });

export const fail = (status: number, code: string, message: string) =>
  Response.json({ success: false, data: null, error: { code, message } }, { status });
