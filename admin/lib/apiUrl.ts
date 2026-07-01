/**
 * Admin panelinin basePath (/admin) ayarı nedeniyle,
 * client-side fetch çağrılarında API URL'lerine /admin prefix'i eklenmesi gerekir.
 * Bu helper fonksiyon bunu otomatik yapar.
 */
export function apiUrl(path: string): string {
  // path = '/api/tours' → '/admin/api/tours'
  return `/admin${path}`;
}
