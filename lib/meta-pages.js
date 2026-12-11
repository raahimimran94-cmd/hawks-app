export function isMetaPage(pathname) {
  return pathname === '/' || pathname === '/build' || /^\/examples\/[\w-]+$/.test(pathname);
}
