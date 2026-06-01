"use client";

import type { Alert } from "@/src/hooks/useAlerts";

type Props = {
  alert: Alert;
  isResponding: boolean;
  onRespond: (id: string) => void;
};

function StarRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-white/70">{label}</span>
      <div className="flex gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg
            key={i}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            className={`h-4 w-4 ${i < value ? "fill-yellow-400" : "fill-white/20"}`}
          >
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
          </svg>
        ))}
      </div>
    </div>
  );
}

export default function AlertPopup({ alert, isResponding, onRespond }: Props) {
  const review = alert.reviewId;
  const ratings = review?.ratings;

  return (
    // Full-screen overlay — pointer-events-all blocks everything beneath
    <div className="fixed inset-0 z-[9999] overflow-y-auto bg-black/70 backdrop-blur-sm">
      {/* Pulse ring to grab attention */}
      <div className="absolute inset-0 animate-ping rounded-none bg-red-600/10 [animation-duration:2s]" />

      <div className="relative flex min-h-full items-start justify-center p-3 pt-[max(env(safe-area-inset-top),0.75rem)] pb-[max(env(safe-area-inset-bottom),0.75rem)] sm:items-center sm:p-4">
        <div className="relative flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-red-500/40 bg-[#1a0a0e] shadow-2xl shadow-red-900/50 max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-red-500/30 bg-red-900/40 px-6 py-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-600 text-white">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="h-5 w-5 fill-current">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm1 15h-2v-2h2zm0-4h-2V7h2z" />
            </svg>
          </span>
          <div>
            <p className="text-base font-bold text-red-300">⚠ Low Rating Alert</p>
            <p className="text-xs text-white/50">
              Received at {new Date(alert.createdAt).toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Body */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {/* Customer info */}
          <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 space-y-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-white/40">Customer</p>
            <p className="text-sm font-semibold text-white">{alert.customerName}</p>
            <p className="text-xs text-white/60">{alert.customerEmail}</p>
            <p className="text-xs text-white/60">{alert.customerPhone}</p>
          </div>

          {/* Overall */}
          <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-sm font-semibold text-white/70">Overall Experience</span>
            <span className="text-2xl font-black text-red-400">{alert.averageRating} / 5</span>
          </div>

          {/* Ratings breakdown */}
          {ratings && (
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3 space-y-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">Ratings</p>
              <StarRow label="Food Quality" value={ratings.foodQuality} />
              <StarRow label="Service" value={ratings.service} />
              <StarRow label="Ambiance" value={ratings.ambiance} />
              <StarRow label="Environment" value={ratings.environment} />
            </div>
          )}

          {/* What went wrong */}
          {review?.whatWentWrong?.length ? (
            <div className="rounded-xl border border-red-500/25 bg-red-950/40 px-4 py-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-red-400">
                What Went Wrong
              </p>
              <ul className="space-y-1">
                {review.whatWentWrong.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-sm text-red-200">
                    <span className="mt-0.5 text-red-400">•</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {/* Additional comments */}
          {review?.additionalComments ? (
            <div className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
              <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-white/40">
                Comment
              </p>
              <p className="text-sm italic text-white/80">&ldquo;{review.additionalComments}&rdquo;</p>
            </div>
          ) : null}
        </div>

        {/* Footer */}
        <div className="border-t border-white/10 bg-white/5 px-6 py-4">
          <button
            type="button"
            disabled={isResponding}
            onClick={() => onRespond(alert._id)}
            className="w-full rounded-xl bg-red-600 py-3 text-sm font-bold text-white transition-all hover:bg-red-500 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isResponding ? "Sending Response…" : "Respond — Got It"}
          </button>
        </div>
        </div>
      </div>
    </div>
  );
}
