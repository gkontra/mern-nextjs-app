const BASE = 'http://admin.invalid';

export const safeNextPath = (value: string): string => {
  try {
    const url = new URL(value, BASE);
    if (!value.startsWith('/') || url.origin !== BASE || url.pathname === '/login') {
      return '/';
    }
    return `${url.pathname}${url.search}`;
  } catch {
    return '/';
  }
};
