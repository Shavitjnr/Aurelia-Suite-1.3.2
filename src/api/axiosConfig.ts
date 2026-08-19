import { fetchTokenFromStorage } from '../utils/storageUtils';

export const makeAuthenticatedRequest = async (
  url: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  data?: unknown
): Promise<{ status: number; data: unknown; headers: Record<string, string> }> => {
  const token = fetchTokenFromStorage();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  await new Promise((resolve) => setTimeout(resolve, 150));

  return {
    status: 200,
    data: { message: `Simulated request to ${url} completed!`, payload: data },
    headers,
  };
};
