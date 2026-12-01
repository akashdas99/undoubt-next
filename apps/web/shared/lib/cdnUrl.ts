export function cdnUrl(pathname: string) {
  const base = process.env.NEXT_PUBLIC_CDNURL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/${pathname.replace(/^\//, "")}`;
}
