const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const request = async (path, options = {}) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    },
    ...options
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }

  return data;
};

export const loginUser = (values) => request('/auth/login', {
  method: 'POST',
  body: JSON.stringify(values)
});

export const signupUser = (values) => request('/auth/signup', {
  method: 'POST',
  body: JSON.stringify(values)
});

export const getProfile = () => request('/auth/profile', {
  method: 'GET'
});

export const logoutUser = () => request('/auth/logout', {
  method: 'POST'
});
