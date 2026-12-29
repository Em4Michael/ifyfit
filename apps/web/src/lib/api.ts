export class ApiError extends Error {
  constructor(public status: number, message: string, public fields?: Record<string, string>) {
    super(message);
  }
}

let refreshing: Promise<boolean> | null = null;
const refresh = () =>
  (refreshing ??= fetch('/api/auth/refresh', { method: 'POST' })
    .then((r) => r.ok)
    .finally(() => {
      refreshing = null;
    }));

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: unknown; headers?: Record<string, string> };

/** Browser-side client. Requests go through the Next.js /api proxy so cookies stay same-origin. */
export async function api<T>(path: string, { method = 'GET', body, headers }: Options = {}): Promise<T> {
  const send = () =>
    fetch(`/api${path}`, {
      method,
      headers: { ...(body !== undefined && { 'Content-Type': 'application/json' }), ...headers },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  let response: Response;
  try {
    response = await send();
    const canRefresh = !['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'].includes(path);
    if (response.status === 401 && canRefresh && (await refresh())) response = await send();
  } catch {
    throw new ApiError(0, 'We could not reach the shop. Check your connection and try again.');
  }
  if (response.status === 204) return undefined as T;
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new ApiError(response.status, data?.message ?? 'Something went wrong', data?.fields);
  return data as T;
}
