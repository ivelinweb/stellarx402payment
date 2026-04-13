export function safeBase64Decode(str: string): string {
  try {
    if (typeof Buffer !== "undefined") {
      return Buffer.from(str, "base64").toString("utf-8");
    }
    return atob(str);
  } catch {
    throw new Error("Invalid base64 string");
  }
}

export function safeBase64Encode(str: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(str, "utf-8").toString("base64");
  }
  return btoa(str);
}

export function encodePaymentHeader(payload: unknown): string {
  return safeBase64Encode(JSON.stringify(payload));
}

export function decodePaymentHeader<T>(header: string): T {
  const decoded = safeBase64Decode(header);
  return JSON.parse(decoded) as T;
}
