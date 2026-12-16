export function isMetaPage(pathname) {
  return pathname === '/' || pathname === '/build' || pathname === '/contact' || /^\/examples\/[\w-]+$/.test(pathname);
}
