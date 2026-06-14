"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Table, { type Column } from "@/src/components/Table";
import type { AuthSession } from "@/src/modules/login";

type WaiterRating = {
  servedBy: string;
  rateWaiter: number;
  _id: string;
};

type ReviewItem = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  overallExperience: number;
  averageRating: number;
  ratings: {
    foodQuality: number;
    service: number;
    ambiance: number;
    environment: number;
  };
  waiterDetails: WaiterRating[];
  likedMost?: string[];
  whatWentWrong?: string[];
  whatWentWrongDetails?: string;
  whatDidYouLove?: string[];
  additionalComments?: string;
  createdAt?: string;
  updatedAt?: string;
};

type ReviewsListResponse = {
  success: boolean;
  message?: string;
  total?: number;
  page?: number;
  per_page?: number;
  total_pages?: number;
  has_next_page?: boolean;
  has_prev_page?: boolean;
  data?: ReviewItem[];
};

type ReviewDetailResponse = {
  success: boolean;
  message?: string;
  data?: ReviewItem;
};

type Waiter = {
  _id: string;
  fullName: string;
};

type WaitersResponse = {
  success: boolean;
  message?: string;
  data?: Waiter[];
};

type ReviewsProps = {
  session: AuthSession;
};

type ReviewItemApiShape = ReviewItem & {
  created_at?: string;
  updated_at?: string;
  reviewedOn?: string;
  reviewed_on?: string;
};

function normalizeReviewDates(review: ReviewItemApiShape): ReviewItem {
  const createdAt =
    review.createdAt ??
    review.created_at ??
    review.reviewedOn ??
    review.reviewed_on ??
    review.updatedAt ??
    review.updated_at;

  const updatedAt = review.updatedAt ?? review.updated_at;

  return {
    ...review,
    createdAt,
    updatedAt,
  };
}

function formatReviewedOn(dateValue?: string) {
  if (!dateValue) {
    return "—";
  }

  const parsedDate = new Date(dateValue);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsedDate);
}

export default function Reviews({ session }: ReviewsProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<1 | -1>(-1);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);

  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [tableWaiterFilterId, setTableWaiterFilterId] = useState<string>("all");
  const [modalWaiterFilterId, setModalWaiterFilterId] = useState<string>("all");
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const waiterNameMap = useMemo(() => {
    return new Map(waiters.map((waiter) => [waiter._id, waiter.fullName]));
  }, [waiters]);

  useEffect(() => {
    const handleResize = () => {
      setIsCompactViewport(window.innerWidth < 1024);
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/reviews?page=${page}&per_page=10&sort=${sort}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as ReviewsListResponse;

      if (!response.ok || !result.success || !result.data) {
        setErrorMessage(result.message || "Unable to load reviews.");
        setIsLoading(false);
        return;
      }

      setReviews(result.data.map((item) => normalizeReviewDates(item as ReviewItemApiShape)));
      setPageInfo({
        page: result.page ?? 1,
        perPage: result.per_page ?? 10,
        total: result.total ?? result.data.length,
        totalPages: result.total_pages ?? 1,
        hasNextPage: result.has_next_page ?? false,
        hasPrevPage: result.has_prev_page ?? false,
      });
    } catch {
      setErrorMessage("Network error while loading reviews.");
    } finally {
      setIsLoading(false);
    }
  }, [page, session.accessToken, sort]);

  const loadWaiters = useCallback(async () => {
    try {
      const response = await fetch("/api/waiters/name-id-list", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as WaitersResponse;

      if (!response.ok || !result.success || !result.data) {
        return;
      }

      setWaiters(result.data);
    } catch {
      setWaiters([]);
    }
  }, [session.accessToken]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    void loadWaiters();
  }, [loadWaiters]);

  const desktopColumns: Column<ReviewItem>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      width: "200px",
    },
    {
      key: "ratings",
      label: "Ratings",
      sortable: false,
      width: "320px",
      render: (value) => {
        const ratings = value as ReviewItem["ratings"] | undefined;

        if (!ratings) {
          return "—";
        }

        return (
          <div className="grid grid-cols-2 gap-1 text-xs text-white/90">
            <span className="rounded-md bg-white/10 px-2 py-1">Food: {ratings.foodQuality}</span>
            <span className="rounded-md bg-white/10 px-2 py-1">Service: {ratings.service}</span>
            <span className="rounded-md bg-white/10 px-2 py-1">Ambiance: {ratings.ambiance}</span>
            <span className="rounded-md bg-white/10 px-2 py-1">Environment: {ratings.environment}</span>
          </div>
        );
      },
    },
    {
      key: "overallExperience",
      label: "Overall Experience",
      sortable: true,
      width: "180px",
      render: (value) => {
        const ratingValue = Number(value ?? 0);

        return (
          <span className="inline-flex items-center rounded-full border border-amber-300/50 bg-amber-400/20 px-3 py-1 text-sm font-semibold text-amber-100">
            {ratingValue.toFixed(1)} / 5
          </span>
        );
      },
    },
    {
      key: "createdAt",
      label: "Reviewed On",
      sortable: true,
      width: "220px",
      render: (value) => {
        return formatReviewedOn(value as string | undefined);
      },
    },
  ];

  const mobileColumns: Column<ReviewItem>[] = [
    {
      key: "name",
      label: "Name",
      sortable: true,
      width: "145px",
    },
    {
      key: "overallExperience",
      label: "Overall",
      sortable: true,
      width: "96px",
      render: (value) => {
        const ratingValue = Number(value ?? 0);

        return (
          <span className="inline-flex items-center rounded-full border border-amber-300/50 bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-100">
            {ratingValue.toFixed(1)}
          </span>
        );
      },
    },
    {
      key: "createdAt",
      label: "Reviewed On",
      sortable: true,
      width: "150px",
      render: (value) => {
        const formattedDate = formatReviewedOn(value as string | undefined);

        return <span className="text-[11px] text-white/80">{formattedDate}</span>;
      },
    },
  ];

  const activeColumns = isCompactViewport ? mobileColumns : desktopColumns;

  const filteredReviews = useMemo(() => {
    if (tableWaiterFilterId === "all") {
      return reviews;
    }

    return reviews.filter((review) =>
      review.waiterDetails?.some((waiterRating) => waiterRating.servedBy === tableWaiterFilterId),
    );
  }, [reviews, tableWaiterFilterId]);

  const openReviewModal = async (review: ReviewItem) => {
    setIsModalOpen(true);
    setDetailLoading(true);
    setDetailError(null);
    setSelectedReview(null);
    setModalWaiterFilterId("all");

    try {
      const response = await fetch(`/api/reviews/${review._id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as ReviewDetailResponse;

      if (!response.ok || !result.success || !result.data) {
        setDetailError(result.message || "Unable to load review details.");
        setDetailLoading(false);
        return;
      }

      setSelectedReview(normalizeReviewDates(result.data as ReviewItemApiShape));
    } catch {
      setDetailError("Network error while loading review details.");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteReview = async (review: ReviewItem) => {
    const isConfirmed = window.confirm(`Delete review from ${review.name}?`);

    if (!isConfirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/reviews/${review._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      const result = (await response.json()) as { success: boolean; message?: string };

      if (!response.ok || !result.success) {
        window.alert(result.message || "Unable to delete review.");
        return;
      }

      if (selectedReview?._id === review._id) {
        setIsModalOpen(false);
        setSelectedReview(null);
      }

      await loadReviews();
    } catch {
      window.alert("Network error while deleting review.");
    }
  };

  const filteredWaiterDetails = useMemo(() => {
    if (!selectedReview?.waiterDetails) {
      return [];
    }

    if (modalWaiterFilterId === "all") {
      return selectedReview.waiterDetails;
    }

    return selectedReview.waiterDetails.filter((waiterRating) => waiterRating.servedBy === modalWaiterFilterId);
  }, [selectedReview?.waiterDetails, modalWaiterFilterId]);

  return (
    <section className="rounded-3xl border border-white/15 bg-white/10 p-3 text-white shadow-xl backdrop-blur md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold md:text-2xl">Reviews</h2>
          <p className="mt-1 text-sm text-white/70">Manage and inspect customer feedback.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={tableWaiterFilterId}
            onChange={(event) => setTableWaiterFilterId(event.target.value)}
            className="rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none"
          >
            <option value="all" className="text-black">All Waiters</option>
            {waiters.map((waiter) => (
              <option key={waiter._id} value={waiter._id} className="text-black">
                {waiter.fullName}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setSort((previous) => (previous === 1 ? -1 : 1))}
            className="rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            Sort: {sort === 1 ? "Oldest First" : "Latest First"}
          </button>
        </div>
      </div>

      <div className="mt-4">
        <Table<ReviewItem>
          columns={activeColumns}
          data={filteredReviews}
          loading={isLoading}
          error={errorMessage}
          actions={{ view: true, delete: true, edit: false }}
          onView={openReviewModal}
          onDelete={handleDeleteReview}
          pageInfo={tableWaiterFilterId === "all" ? pageInfo : undefined}
          onPageChange={tableWaiterFilterId === "all" ? setPage : undefined}
          compact={isCompactViewport}
          stickyActionColumn={!isCompactViewport}
          emptyMessage={tableWaiterFilterId === "all" ? "No reviews found for this page." : "No reviews found for selected waiter on this page."}
        />
      </div>

      {isModalOpen && hasMounted
        ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/72 p-3 md:p-6" role="dialog" aria-modal="true">
          <div className="flex h-[min(88dvh,760px)] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#7a1e2b] text-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#7a1e2b]/95 px-4 py-3 backdrop-blur md:px-6">
              <div>
                <h3 className="text-xl font-semibold">Review Details</h3>
                <p className="text-sm text-white/70">Detailed feedback modal</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setSelectedReview(null);
                  setDetailError(null);
                }}
                className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close details modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
            {detailLoading ? (
              <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                <div className="h-24 animate-pulse rounded-xl bg-white/10" />
              </div>
            ) : detailError ? (
              <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">{detailError}</p>
            ) : selectedReview ? (
              <div className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Name</p>
                    <p className="mt-1 font-semibold text-white">{selectedReview.name}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Overall Experience</p>
                    <p className="mt-1 text-lg font-bold text-amber-100">{selectedReview.overallExperience.toFixed(1)} / 5</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Email</p>
                    <p className="mt-1 break-words text-sm text-white/85">{selectedReview.email}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Phone</p>
                    <p className="mt-1 text-sm text-white/85">{selectedReview.phone || "—"}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3 md:col-span-2">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Reviewed On</p>
                    <p className="mt-1 text-sm text-white/85">{formatReviewedOn(selectedReview.createdAt)}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                  <h4 className="text-sm font-semibold">Rating Breakdown</h4>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-white/90 md:grid-cols-4">
                    <p className="rounded-lg bg-white/10 px-3 py-2">Food: {selectedReview.ratings.foodQuality}</p>
                    <p className="rounded-lg bg-white/10 px-3 py-2">Service: {selectedReview.ratings.service}</p>
                    <p className="rounded-lg bg-white/10 px-3 py-2">Ambiance: {selectedReview.ratings.ambiance}</p>
                    <p className="rounded-lg bg-white/10 px-3 py-2">Environment: {selectedReview.ratings.environment}</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h4 className="text-sm font-semibold">Waiter Ratings</h4>

                    <select
                      value={modalWaiterFilterId}
                      onChange={(event) => setModalWaiterFilterId(event.target.value)}
                      className="rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm text-white outline-none"
                    >
                      <option value="all" className="text-black">All Waiters</option>
                      {waiters.map((waiter) => (
                        <option key={waiter._id} value={waiter._id} className="text-black">
                          {waiter.fullName}
                        </option>
                      ))}
                    </select>
                  </div>

                  {filteredWaiterDetails.length === 0 ? (
                    <p className="mt-3 text-sm text-white/70">No waiter ratings available for selected filter.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {filteredWaiterDetails.map((waiterRating) => (
                        <div key={waiterRating._id} className="flex items-center justify-between rounded-lg bg-white/10 px-3 py-2 text-sm">
                          <span>{waiterNameMap.get(waiterRating.servedBy) || waiterRating.servedBy}</span>
                          <span className="font-semibold text-amber-100">{waiterRating.rateWaiter.toFixed(1)} / 5</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">What Went Wrong</p>
                    <p className="mt-2 text-sm text-white/85">{selectedReview.whatWentWrongDetails || selectedReview.whatWentWrong?.join(", ") || "—"}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Additional Comments</p>
                    <p className="mt-2 text-sm text-white/85">{selectedReview.additionalComments || "—"}</p>
                  </div>
                </div>
              </div>
            ) : null}
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </section>
  );
}
