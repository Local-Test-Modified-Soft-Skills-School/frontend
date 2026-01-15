export const decodeToken = (token) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode token:', error);
    return null;
  }
};


export const isTokenValid = (token) => {
  if (!token) return false;

  const decoded = decodeToken(token);
  if (!decoded || !decoded.exp) return false;

  const currentTime = Date.now() / 1000;
  
  return decoded.exp > currentTime + 60;
};


export const getValidToken = () => {
  const token = localStorage.getItem('authToken');
  
  if (!token) return null;
  
  if (!isTokenValid(token)) {
    clearAuthData();
    return null;
  }
  
  return token;
};


export const clearAuthData = () => {
  localStorage.removeItem('authToken');
  localStorage.removeItem('userId');
  localStorage.removeItem('cachedUserInfo');
  localStorage.removeItem('cachedNotifications');
  
  const keysToRemove = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('user_')) {
      keysToRemove.push(key);
    }
  }
  keysToRemove.forEach(key => localStorage.removeItem(key));
};


export const redirectToLogin = () => {
  if (window.location.pathname !== '/login' && window.location.pathname !== '/registration') {
    window.location.href = '/login';
  }
};


export const performLogout = () => {
  clearAuthData();
  redirectToLogin();
};
