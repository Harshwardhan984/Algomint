export const apiFetch = async (endpoint: string, options: RequestInit = {}) => {
  const url = endpoint.startsWith('http') ? endpoint : `http://localhost:5000${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;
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
  const response = await fetch('http://localhost:5000/upload', {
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
