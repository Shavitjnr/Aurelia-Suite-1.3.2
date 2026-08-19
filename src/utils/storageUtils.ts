import type { StorageType } from '../types/auth';

const TOKEN_KEY = 'final_suite_jwt_access_token';
const STORAGE_PREF_KEY = 'final_suite_storage_preference';

export const getStoragePreference = (): StorageType => {
  const pref = localStorage.getItem(STORAGE_PREF_KEY);
  return (pref as StorageType) || 'localStorage';
};

export const setStoragePreference = (type: StorageType): void => {
  localStorage.setItem(STORAGE_PREF_KEY, type);
};

export const fetchTokenFromStorage = (): string | null => {
  const pref = getStoragePreference();
  if (pref === 'sessionStorage') {
    return sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY);
  }
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
};

export const persistToken = (token: string, storageType: StorageType): void => {
  setStoragePreference(storageType);
  if (storageType === 'sessionStorage') {
    sessionStorage.setItem(TOKEN_KEY, token);
    localStorage.removeItem(TOKEN_KEY);
  } else {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.removeItem(TOKEN_KEY);
  }
};

export const removeTokenFromStorage = (): void => {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
};
