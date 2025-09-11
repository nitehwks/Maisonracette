import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

// Cache for CSRF token to avoid multiple requests
let csrfTokenCache: string | null = null;
let csrfTokenPromise: Promise<string> | null = null;

async function getCsrfToken(): Promise<string> {
  // Return cached token if available
  if (csrfTokenCache) {
    return csrfTokenCache;
  }
  
  // Return existing promise if one is in flight
  if (csrfTokenPromise) {
    return csrfTokenPromise;
  }
  
  // Create new promise to fetch token
  csrfTokenPromise = fetch("/api/csrf-token", {
    credentials: "include"
  })
    .then(res => {
      if (!res.ok) {
        throw new Error(`Failed to fetch CSRF token: ${res.status}`);
      }
      return res.json();
    })
    .then(data => {
      csrfTokenCache = data.csrfToken;
      csrfTokenPromise = null; // Clear the promise
      return data.csrfToken;
    })
    .catch(err => {
      csrfTokenPromise = null; // Clear the promise on error
      throw err;
    });
  
  return csrfTokenPromise;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = {
    ...(data ? { "Content-Type": "application/json" } : {}),
  };
  
  // Add CSRF token for state-changing methods
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) {
    try {
      const csrfToken = await getCsrfToken();
      headers['X-CSRF-Token'] = csrfToken;
    } catch (err) {
      console.warn('Failed to get CSRF token:', err);
      // Continue without token - server will reject but we'll get a proper error
    }
  }
  
  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  // If we get a 403 CSRF error, clear the cached token and retry once
  if (res.status === 403 && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method.toUpperCase())) {
    try {
      const responseText = await res.clone().text();
      if (responseText.includes('CSRF token')) {
        console.log('CSRF token invalid, refreshing and retrying...');
        csrfTokenCache = null; // Clear cached token
        const newToken = await getCsrfToken();
        headers['X-CSRF-Token'] = newToken;
        
        // Retry the request with new token
        const retryRes = await fetch(url, {
          method,
          headers,
          body: data ? JSON.stringify(data) : undefined,
          credentials: "include",
        });
        
        await throwIfResNotOk(retryRes);
        return retryRes;
      }
    } catch (retryErr) {
      console.warn('Failed to retry with new CSRF token:', retryErr);
      // Fall through to original error handling
    }
  }

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const res = await fetch(queryKey.join("/") as string, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
