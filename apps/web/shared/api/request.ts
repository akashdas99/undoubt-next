export class ApiError extends Error {
  body: unknown;
  status?: number;

  constructor(body: unknown, status?: number) {
    super("Request failed");
    this.name = "ApiError";
    this.body = body || { message: "Request failed" };
    this.status = status;
  }
}

export function orNull(error: unknown) {
  if (error instanceof ApiError) return null;
  throw error;
}

export function nullOn(status: number) {
  return (error: unknown) => {
    if (error instanceof ApiError && error.status === status) return null;
    throw error;
  };
}

export function apiOrigin() {
  const configured = process.env.NEXT_PUBLIC_API_URL;
  if (!configured) {
    throw new Error("NEXT_PUBLIC_API_URL is required");
  }
  return configured.replace(/\/$/, "");
}

export const httpMethod = {
  get: "GET",
  post: "POST",
  put: "PUT",
  patch: "PATCH",
  delete: "DELETE",
} as const;

export const httpStatus = {
  noContent: 204,
  badRequest: 400,
  unauthorized: 401,
  notFound: 404,
} as const;

export type ApiMethod = (typeof httpMethod)[keyof typeof httpMethod];

export type ApiRequestInit = {
  method: ApiMethod;
  body?: unknown;
  cookie?: string;
  headers?: Record<string, string>;
  searchParams?: Record<string, string | number | undefined>;
};

function requestUrl(
  path: string,
  searchParams?: Record<string, string | number | undefined>
) {
  const base = `${apiOrigin()}${path}`;
  if (!searchParams) {
    return base;
  }
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value !== undefined) {
      params.append(key, String(value));
    }
  }
  const query = params.toString();
  return query ? `${base}?${query}` : base;
}

export async function apiRequest<T>(
  path: string,
  init: ApiRequestInit
): Promise<T> {
  const url = requestUrl(path, init.searchParams);
  let response: Response;
  try {
    const headers: Record<string, string> = { ...init.headers };
    if (init.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    if (init.cookie) {
      headers.cookie = init.cookie;
    }
    response = await fetch(url, {
      method: init.method,
      credentials: init.cookie ? "omit" : "include",
      headers,
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      cache: "no-store",
    });
  } catch {
    throw new ApiError({ message: "Something went wrong" });
  }
  const body = await readJson(response);
  if (!response.ok) {
    throw new ApiError(body, response.status);
  }
  return body as T;
}

async function readJson(response: Response): Promise<unknown> {
  if (response.status === httpStatus.noContent) {
    return null;
  }
  try {
    return await response.json();
  } catch {
    if (!response.ok) return null;
    throw new ApiError(
      { message: "Invalid response from server" },
      response.status
    );
  }
}
