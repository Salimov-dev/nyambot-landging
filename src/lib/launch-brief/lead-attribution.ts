export const LEAD_ATTRIBUTION_COOKIE = {
  YCLID: "nb_yclid",
  CLIENT_ID: "_ym_uid",
} as const;

const YCLID = /^[A-Za-z0-9_-]{1,64}$/;
const CLIENT_ID = /^\d{1,32}$/;

export function readLeadAttribution(header: string | null) {
  const cookies = header?.split(";").map((part) => part.trim()) ?? [];
  function read(name: string, pattern: RegExp): string | null {
    const prefix = `${name}=`;
    const value = cookies
      .find((part) => part.startsWith(prefix))
      ?.slice(prefix.length);
    return value && pattern.test(value) ? value : null;
  }
  const adYclid = read(LEAD_ATTRIBUTION_COOKIE.YCLID, YCLID);
  const adYmClientId = read(LEAD_ATTRIBUTION_COOKIE.CLIENT_ID, CLIENT_ID);
  return {
    ...(adYclid ? { adYclid } : {}),
    ...(adYmClientId ? { adYmClientId } : {}),
  };
}
