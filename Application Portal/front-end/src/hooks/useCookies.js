import { useContext } from 'react';
import { CookiesContext } from '../contexts/CookiesContext';

export function useCookies() {
  const context = useContext(CookiesContext);
  if (!context) {
    throw new Error('useCookies must be used within a CookiesProvider');
  }
  return context;
}