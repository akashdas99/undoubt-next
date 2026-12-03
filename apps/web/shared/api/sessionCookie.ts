import "server-only";
import { ACCESS_COOKIE } from "@workspace/constants";
import { cookies } from "next/headers";

const FORWARDED_COOKIES = [ACCESS_COOKIE];

export async function sessionCookie() {
  const store = await cookies();
  const pairs = FORWARDED_COOKIES.flatMap((name) => {
    const value = store.get(name)?.value;
    return value ? [`${name}=${value}`] : [];
  });
  return pairs.length ? pairs.join("; ") : undefined;
}
