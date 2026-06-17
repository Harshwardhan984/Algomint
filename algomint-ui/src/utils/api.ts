export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
  const fetchOptions: RequestInit = {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  };
  
  // Clean up manual authorization headers if any slipped through
  if (fetchOptions.headers && 'Authorization' in fetchOptions.headers) {
    delete (fetchOptions.headers as Record<string, string>).Authorization;
  }

  const response = await fetch(url, fetchOptions);
  return response;
};

export const uploadFile = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);
  const response = const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
    credentials: 'include',
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'File upload failed');
  }
  return data.url;
};
