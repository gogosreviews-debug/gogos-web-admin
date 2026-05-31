"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Table, { type Column } from "@/src/components/Table";
import type { AuthSession } from "@/src/modules/login";

type Waiter = {
  _id: string;
  fullName: string;
  phone: string;
  totalRatingScore: number;
  totalRatingCount: number;
  averageWaiterRating: number;
  isDeleted?: boolean;
  createdAt?: string;
  updatedAt?: string;
  createdBy?: {
    _id: string;
    email: string;
    role: number;
    fullName: string;
  } | null;
};

type WaitersListResponse = {
  success: boolean;
  message?: string;
  total?: number;
  page?: number;
  per_page?: number;
  total_pages?: number;
  has_next_page?: boolean;
  has_prev_page?: boolean;
  data?: Waiter[];
};

type WaiterDetailResponse = {
  success: boolean;
  message?: string;
  data?: Waiter;
};

type WaitersProps = {
  session: AuthSession;
};

export default function Waiters({ session }: WaitersProps) {
  const [waiters, setWaiters] = useState<Waiter[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [pageInfo, setPageInfo] = useState({
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [isCompactViewport, setIsCompactViewport] = useState(false);

  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [selectedWaiter, setSelectedWaiter] = useState<Waiter | null>(null);

  const [editFullName, setEditFullName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [createFullName, setCreateFullName] = useState("");
  const [createPhone, setCreatePhone] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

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

  const loadWaiters = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/waiters?page=${page}&per_page=10`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as WaitersListResponse;

      if (!response.ok || !result.success || !result.data) {
        setErrorMessage(result.message || "Unable to load waiters list.");
        setIsLoading(false);
        return;
      }

      setWaiters(result.data);
      setPageInfo({
        page: result.page ?? 1,
        perPage: result.per_page ?? 10,
        total: result.total ?? result.data.length,
        totalPages: result.total_pages ?? 1,
        hasNextPage: result.has_next_page ?? false,
        hasPrevPage: result.has_prev_page ?? false,
      });
    } catch {
      setErrorMessage("Network error while loading waiters.");
    } finally {
      setIsLoading(false);
    }
  }, [page, session.accessToken]);

  useEffect(() => {
    void loadWaiters();
  }, [loadWaiters]);

  const openViewModal = async (waiter: Waiter) => {
    setViewModalOpen(true);
    setModalLoading(true);
    setModalError(null);
    setSelectedWaiter(null);

    try {
      const response = await fetch(`/api/waiters/${waiter._id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as WaiterDetailResponse;

      if (!response.ok || !result.success || !result.data) {
        setModalError(result.message || "Unable to load waiter details.");
        setModalLoading(false);
        return;
      }

      setSelectedWaiter(result.data);
    } catch {
      setModalError("Network error while loading waiter details.");
    } finally {
      setModalLoading(false);
    }
  };

  const openEditModal = async (waiter: Waiter) => {
    setEditModalOpen(true);
    setModalLoading(true);
    setModalError(null);
    setSelectedWaiter(null);

    try {
      const response = await fetch(`/api/waiters/${waiter._id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      });

      const result = (await response.json()) as WaiterDetailResponse;

      if (!response.ok || !result.success || !result.data) {
        setModalError(result.message || "Unable to load waiter details.");
        setModalLoading(false);
        return;
      }

      setSelectedWaiter(result.data);
      setEditFullName(result.data.fullName ?? "");
      setEditPhone(result.data.phone ?? "");
    } catch {
      setModalError("Network error while loading waiter details.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleUpdateWaiter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!selectedWaiter?._id) {
      return;
    }

    setIsSaving(true);
    setModalError(null);

    try {
      const response = await fetch(`/api/waiters/${selectedWaiter._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          fullName: editFullName.trim(),
          phone: editPhone.trim(),
        }),
      });

      const result = (await response.json()) as { success: boolean; message?: string; data?: Waiter };

      if (!response.ok || !result.success) {
        setModalError(result.message || "Unable to update waiter.");
        setIsSaving(false);
        return;
      }

      setEditModalOpen(false);
      setSelectedWaiter(null);
      await loadWaiters();
    } catch {
      setModalError("Network error while updating waiter.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteWaiter = async (waiter: Waiter) => {
    const isConfirmed = window.confirm(`Delete waiter ${waiter.fullName}?`);

    if (!isConfirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/waiters/${waiter._id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
        },
      });

      const result = (await response.json()) as { success: boolean; message?: string };

      if (!response.ok || !result.success) {
        window.alert(result.message || "Unable to delete waiter.");
        return;
      }

      if (selectedWaiter?._id === waiter._id) {
        setViewModalOpen(false);
        setEditModalOpen(false);
        setSelectedWaiter(null);
      }

      await loadWaiters();
    } catch {
      window.alert("Network error while deleting waiter.");
    }
  };

  const handleCreateWaiter = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsCreating(true);
    setCreateError(null);

    try {
      const response = await fetch("/api/waiters", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.accessToken}`,
        },
        body: JSON.stringify({
          fullName: createFullName.trim(),
          phone: createPhone.trim(),
        }),
      });

      const result = (await response.json()) as { success: boolean; message?: string };

      if (!response.ok || !result.success) {
        setCreateError(result.message || "Unable to create waiter.");
        setIsCreating(false);
        return;
      }

      setCreateModalOpen(false);
      setCreateFullName("");
      setCreatePhone("");
      await loadWaiters();
    } catch {
      setCreateError("Network error while creating waiter.");
    } finally {
      setIsCreating(false);
    }
  };

  const desktopColumns: Column<Waiter>[] = [
    {
      key: "fullName",
      label: "Waiter Name",
      sortable: true,
      width: "220px",
    },
    {
      key: "totalRatingScore",
      label: "Total Score",
      sortable: true,
      width: "160px",
      render: (value) => <span className="font-semibold text-white">{Number(value ?? 0)}</span>,
    },
    {
      key: "totalRatingCount",
      label: "Total Count",
      sortable: true,
      width: "160px",
      render: (value) => <span className="font-semibold text-white">{Number(value ?? 0)}</span>,
    },
    {
      key: "averageWaiterRating",
      label: "Average Rating",
      sortable: true,
      width: "180px",
      render: (value) => {
        const ratingValue = Number(value ?? 0);

        return (
          <span className="inline-flex items-center rounded-full border border-amber-300/50 bg-amber-400/20 px-3 py-1 text-sm font-semibold text-amber-100">
            {ratingValue.toFixed(2)} / 5
          </span>
        );
      },
    },
  ];

  const mobileColumns: Column<Waiter>[] = [
    {
      key: "fullName",
      label: "Name",
      sortable: true,
      width: "155px",
    },
    {
      key: "averageWaiterRating",
      label: "Avg",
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
  ];

  const activeColumns = useMemo(() => (isCompactViewport ? mobileColumns : desktopColumns), [isCompactViewport]);

  return (
    <section className="rounded-3xl border border-white/15 bg-white/10 p-3 text-white shadow-xl backdrop-blur md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold md:text-2xl">Waiters</h2>
          <p className="mt-1 text-sm text-white/70">Manage waiter ratings and profiles.</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateModalOpen(true);
            setCreateError(null);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-emerald-300/35 bg-emerald-500/20 px-3.5 py-2 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Waiter
        </button>
      </div>

      <div className="mt-4">
        <Table<Waiter>
          columns={activeColumns}
          data={waiters}
          loading={isLoading}
          error={errorMessage}
          actions={{ view: true, edit: true, delete: true }}
          onView={openViewModal}
          onEdit={openEditModal}
          onDelete={handleDeleteWaiter}
          pageInfo={pageInfo}
          onPageChange={setPage}
          compact={isCompactViewport}
          stickyActionColumn={!isCompactViewport}
          emptyMessage="No waiters found."
        />
      </div>

      {viewModalOpen && hasMounted
        ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/72 p-3 md:p-6" role="dialog" aria-modal="true">
          <div className="flex h-[min(88dvh,720px)] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#7a1e2b] text-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#7a1e2b]/95 px-4 py-3 backdrop-blur md:px-6">
              <div>
                <h3 className="text-xl font-semibold">Waiter Details</h3>
                <p className="text-sm text-white/70">Detailed waiter information</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setViewModalOpen(false);
                  setSelectedWaiter(null);
                  setModalError(null);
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
              {modalLoading ? (
                <div className="space-y-3">
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
                </div>
              ) : modalError ? (
                <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">{modalError}</p>
              ) : selectedWaiter ? (
                <div className="space-y-3">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Full Name</p>
                    <p className="mt-1 font-semibold text-white">{selectedWaiter.fullName}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Phone</p>
                    <p className="mt-1 text-sm text-white/85">{selectedWaiter.phone || "—"}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Total Rating Score</p>
                    <p className="mt-1 font-semibold text-white">{selectedWaiter.totalRatingScore}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Total Rating Count</p>
                    <p className="mt-1 font-semibold text-white">{selectedWaiter.totalRatingCount}</p>
                  </div>
                  <div className="rounded-xl border border-white/15 bg-white/5 p-3 md:col-span-2">
                    <p className="text-xs uppercase tracking-[0.15em] text-white/65">Average Waiter Rating</p>
                    <p className="mt-1 text-lg font-bold text-amber-100">{selectedWaiter.averageWaiterRating.toFixed(2)} / 5</p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/15 bg-white/5 p-3 text-sm text-white/80">
                  <p><span className="font-semibold text-white">Created By:</span> {selectedWaiter.createdBy?.fullName || "N/A"}</p>
                  <p><span className="font-semibold text-white">Created At:</span> {selectedWaiter.createdAt ? new Date(selectedWaiter.createdAt).toLocaleString() : "—"}</p>
                  <p><span className="font-semibold text-white">Updated At:</span> {selectedWaiter.updatedAt ? new Date(selectedWaiter.updatedAt).toLocaleString() : "—"}</p>
                </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>,
        document.body,
      ) : null}

      {editModalOpen && hasMounted
        ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/72 p-3 md:p-6" role="dialog" aria-modal="true">
          <div className="flex h-[min(82dvh,620px)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#7a1e2b] text-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#7a1e2b]/95 px-4 py-3 backdrop-blur md:px-6">
              <div>
                <h3 className="text-xl font-semibold">Edit Waiter</h3>
                <p className="text-sm text-white/70">Update waiter information</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditModalOpen(false);
                  setSelectedWaiter(null);
                  setModalError(null);
                }}
                className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close edit modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
              {modalLoading ? (
                <div className="h-16 animate-pulse rounded-xl bg-white/10" />
              ) : (
                <form onSubmit={handleUpdateWaiter} className="space-y-4">
                <div>
                  <label htmlFor="edit-full-name" className="mb-2 block text-sm text-white/80">Full Name</label>
                  <input
                    id="edit-full-name"
                    type="text"
                    value={editFullName}
                    onChange={(event) => setEditFullName(event.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-white outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="edit-phone" className="mb-2 block text-sm text-white/80">Phone</label>
                  <input
                    id="edit-phone"
                    type="text"
                    value={editPhone}
                    onChange={(event) => setEditPhone(event.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-white outline-none"
                    required
                  />
                </div>

                {modalError ? (
                  <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">{modalError}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full rounded-xl border border-emerald-300/35 bg-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
                </form>
              )}
            </div>
          </div>
        </div>,
        document.body,
      ) : null}

      {createModalOpen && hasMounted
        ? createPortal(
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/72 p-3 md:p-6" role="dialog" aria-modal="true">
          <div className="flex h-[min(80dvh,560px)] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/15 bg-[#7a1e2b] text-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-white/10 bg-[#7a1e2b]/95 px-4 py-3 backdrop-blur md:px-6">
              <div>
                <h3 className="text-xl font-semibold">Create Waiter</h3>
                <p className="text-sm text-white/70">Add a new waiter profile</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCreateModalOpen(false);
                  setCreateError(null);
                }}
                className="rounded-xl border border-white/20 bg-white/10 p-2 text-white hover:bg-white/20"
                aria-label="Close create modal"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">
              <form onSubmit={handleCreateWaiter} className="space-y-4">
                <div>
                  <label htmlFor="create-full-name" className="mb-2 block text-sm text-white/80">Full Name</label>
                  <input
                    id="create-full-name"
                    type="text"
                    value={createFullName}
                    onChange={(event) => setCreateFullName(event.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-white outline-none"
                    required
                  />
                </div>

                <div>
                  <label htmlFor="create-phone" className="mb-2 block text-sm text-white/80">Phone</label>
                  <input
                    id="create-phone"
                    type="text"
                    value={createPhone}
                    onChange={(event) => setCreatePhone(event.target.value)}
                    className="w-full rounded-xl border border-white/20 bg-white/10 px-3 py-2.5 text-white outline-none"
                    required
                  />
                </div>

                {createError ? (
                  <p className="rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">{createError}</p>
                ) : null}

                <button
                  type="submit"
                  disabled={isCreating}
                  className="w-full rounded-xl border border-emerald-300/35 bg-emerald-500/20 px-4 py-2.5 text-sm font-semibold text-emerald-100 transition hover:bg-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isCreating ? "Creating..." : "Create Waiter"}
                </button>
              </form>
            </div>
          </div>
        </div>,
        document.body,
      ) : null}
    </section>
  );
}
