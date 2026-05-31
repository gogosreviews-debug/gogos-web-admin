"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type WaiterDetail = {
  servedBy: string;
  rateWaiter: number;
  _id: string;
};

export type AlertReview = {
  _id: string;
  ratings: {
    foodQuality: number;
    service: number;
    ambiance: number;
    environment: number;
  };
  name: string;
  email: string;
  phone: string;
  overallExperience: number;
  likedMost: string[];
  waiterDetails: WaiterDetail[];
  whatWentWrong: string[];
  whatDidYouLove: string[];
  additionalComments: string;
  createdAt: string;
};

export type Alert = {
  _id: string;
  reviewId: AlertReview;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  averageRating: number;
  status: string;
  createdAt: string;
};

const POLL_INTERVAL = 10_000; // 10 seconds

export function useAlerts(accessToken: string | null) {
  const [currentAlert, setCurrentAlert] = useState<Alert | null>(null);
  const [isResponding, setIsResponding] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchPending = useCallback(async () => {
    if (!accessToken) return;

    try {
      const res = await fetch("/api/alerts/pending", {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      });

      if (!res.ok) return;

      const json = await res.json();

      if (json.success && json.count > 0 && Array.isArray(json.data)) {
        // Show the first pending alert; we only surface one at a time
        setCurrentAlert(json.data[0] as Alert);
      } else {
        setCurrentAlert(null);
      }
    } catch {
      // Network error — keep whatever is already on screen
    }
  }, [accessToken]);

  // Start polling as soon as we have a token
  useEffect(() => {
    if (!accessToken) return;

    fetchPending(); // immediate first check

    intervalRef.current = setInterval(fetchPending, POLL_INTERVAL);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, [accessToken, fetchPending]);

  const respondToAlert = useCallback(
    async (alertId: string) => {
      if (!accessToken) return;
      setIsResponding(true);

      try {
        const res = await fetch(`/api/alerts/${alertId}/respond`, {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: "no-store",
        });

        if (res.ok) {
          // Clear current alert then immediately re-check for more
          setCurrentAlert(null);
          await fetchPending();
        }
      } catch {
        // Silently fail; alert stays visible so admin can retry
      } finally {
        setIsResponding(false);
      }
    },
    [accessToken, fetchPending],
  );

  return { currentAlert, isResponding, respondToAlert };
}
