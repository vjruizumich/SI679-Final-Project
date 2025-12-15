const API_URL = 'http://localhost:6790/api'; 

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { 'Authorization': `Bearer ${token}` } : {};
};

export const handleGet = async (endpoint) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) throw new Error('API Error');
  return response.json();
};

export const handlePost = async (endpoint, data) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      ...getAuthHeaders() 
    },
    body: JSON.stringify(data),
  });
  
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('token');
    window.location.href = '/login'; 
  }

  if (!response.ok) throw new Error('API Error');
  return response.json();
};

export const handlePatch = async (endpoint, data) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'PATCH',
    headers: { 
      'Content-Type': 'application/json',
      ...getAuthHeaders() 
    },
    body: JSON.stringify(data),
  });
  
  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem('token');
    window.location.href = '/login'; 
  }

  if (!response.ok) throw new Error('API Error');
  return response.json();
};

export const handleDelete = async (endpoint) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: 'DELETE',
    headers: { ...getAuthHeaders() }
  });
  if (!response.ok) throw new Error('API Error');
  return response.json();
};