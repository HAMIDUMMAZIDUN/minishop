export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export const FALLBACK_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600" viewBox="0 0 600 600">
      <rect width="600" height="600" fill="#F5F5F4"/>
      <g fill="none" stroke="#A8A29E" stroke-width="14" stroke-linecap="round" stroke-linejoin="round">
        <rect x="195" y="180" width="210" height="220" rx="20"/>
        <path d="M245 180v-22a55 55 0 0 1 110 0v22"/>
        <circle cx="265" cy="255" r="8" fill="#A8A29E"/>
        <circle cx="335" cy="255" r="8" fill="#A8A29E"/>
      </g>
      <text x="300" y="458" font-family="sans-serif" font-size="24" fill="#78716C" text-anchor="middle">MiniShop Product</text>
    </svg>`
  );

export function resolveImageUrl(url: string | null | undefined): string {
  if (!url || !url.trim()) return FALLBACK_IMAGE;
  return url.trim();
}
