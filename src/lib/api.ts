import { z } from 'zod';

interface FetchOptions extends RequestInit {
  validateResponse?: z.ZodSchema;
}

/**
 * Type-safe fetch wrapper for API calls
 * @param url - API endpoint URL
 * @param options - Fetch options with optional response validation
 * @returns Parsed and validated response
 */
export async function apiCall<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const { validateResponse, ...fetchOptions } = options;

  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...fetchOptions.headers,
      },
      ...fetchOptions,
    });

    if (!response.ok) {
      throw new ApiError(`HTTP ${response.status}: ${response.statusText}`, response.status);
    }

    const data = await response.json();

    if (validateResponse) {
      return validateResponse.parse(data);
    }

    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      error instanceof Error ? error.message : 'Unknown error occurred',
      500
    );
  }
}

/**
 * Custom error class for API errors
 */
export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Helper to construct API URLs with query parameters
 */
export function createUrl(path: string, params?: Record<string, string | number>): string {
  const url = new URL(path, window.location.origin);
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, String(value));
    });
  }
  return url.toString();
}
