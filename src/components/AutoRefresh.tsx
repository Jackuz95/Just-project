"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Re-fetches the (server-rendered) dashboard on an interval so live location
// pings from the telematics webhook show up without a manual reload.
export default function AutoRefresh({ intervalMs = 10000 }: { intervalMs?: number }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(() => router.refresh(), intervalMs);
    return () => clearInterval(id);
  }, [router, intervalMs]);

  return null;
}
