"use client";
import { useEffect } from "react";
import { parseCur, setShownCur } from "@/lib/money";

/* Tells the browser which currency this account sees (dollars in the United States) and at which rate, so prices
   drawn in the browser match the ones from the server. */
export default function CurSync({ want }: { want: string }) {
  setShownCur(parseCur(want));
  useEffect(() => {
    const now = document.cookie.match(/(?:^|; )brq_cur=([^;]+)/)?.[1];
    if (now && decodeURIComponent(now) === want) return;
    document.cookie = `brq_cur=${encodeURIComponent(want)}; path=/; max-age=${365 * 86400}; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  }, [want]);
  return null;
}
