"use client";

import { useState, useMemo } from "react";

export interface Column<T> {
	key: keyof T;
	label: string;
	sortable?: boolean;
	width?: string;
	render?: (value: unknown, row: T) => React.ReactNode;
}

export interface TableActions {
	view?: boolean;
	edit?: boolean;
	delete?: boolean;
}

export interface TableProps<T> {
	columns: Column<T>[];
	data: T[];
	actions?: TableActions;
	onView?: (row: T) => void;
	onEdit?: (row: T) => void;
	onDelete?: (row: T) => void;
	loading?: boolean;
	error?: string | null;
	pageInfo?: {
		page: number;
		perPage: number;
		total: number;
		totalPages: number;
		hasNextPage: boolean;
		hasPrevPage: boolean;
	};
	onPageChange?: (page: number) => void;
	emptyMessage?: string;
	compact?: boolean;
	stickyActionColumn?: boolean;
}

type SortConfig = {
	key: string;
	direction: "asc" | "desc";
} | null;

export default function Table<T extends Record<string, unknown>>({
	columns,
	data,
	actions = { view: true, edit: true, delete: true },
	onView,
	onEdit,
	onDelete,
	loading = false,
	error = null,
	pageInfo,
	onPageChange,
	emptyMessage = "No data available",
	compact = false,
	stickyActionColumn = true,
}: TableProps<T>) {
	const [sortConfig, setSortConfig] = useState<SortConfig>(null);

	const sortedData = useMemo(() => {
		if (!sortConfig) return data;

		const sorted = [...data].sort((a, b) => {
			const aValue = a[sortConfig.key as keyof T];
			const bValue = b[sortConfig.key as keyof T];

			if (aValue === null || aValue === undefined) return 1;
			if (bValue === null || bValue === undefined) return -1;

			if (typeof aValue === "string" && typeof bValue === "string") {
				return sortConfig.direction === "asc"
					? aValue.localeCompare(bValue)
					: bValue.localeCompare(aValue);
			}

			if (typeof aValue === "number" && typeof bValue === "number") {
				return sortConfig.direction === "asc" ? aValue - bValue : bValue - aValue;
			}

			return 0;
		});

		return sorted;
	}, [data, sortConfig]);

	const handleSort = (key: string) => {
		setSortConfig((prev) => {
			if (prev?.key === key) {
				return prev.direction === "asc" ? { key, direction: "desc" } : null;
			}

			return { key, direction: "asc" };
		});
	};

	const handleNextPage = () => {
		if (pageInfo?.hasNextPage && onPageChange) {
			onPageChange(pageInfo.page + 1);
		}
	};

	const handlePrevPage = () => {
		if (pageInfo?.hasPrevPage && onPageChange) {
			onPageChange(pageInfo.page - 1);
		}
	};

	const hasActions = actions.view || actions.edit || actions.delete;

	return (
		<div className="w-full">
			{error && (
				<div className="mb-4 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">
					{error}
				</div>
			)}

			<div className="overflow-x-auto rounded-2xl border border-white/15 bg-white/5 p-2 backdrop-blur md:p-3">
				<table className={`min-w-full ${compact ? "table-fixed" : "table-auto"} border-separate border-spacing-0`}>
					<thead>
						<tr>
							{columns.map((col, columnIndex) => (
								<th
									key={String(col.key)}
									onClick={() => {
										if (col.sortable !== false) {
											handleSort(String(col.key));
										}
									}}
									className={`border-b border-white/10 bg-white/12 ${columnIndex !== columns.length - 1 || hasActions ? "border-r border-white/10" : ""} ${compact ? "px-2.5 py-2 text-xs" : "px-4 py-3 text-sm"} text-left font-semibold text-white ${
										col.sortable !== false ? "cursor-pointer hover:bg-white/10" : ""
									} transition`}
									style={{ width: col.width || "auto", minWidth: compact ? "auto" : col.width || "120px" }}
								>
									<div className="flex items-center gap-2">
										<span>{col.label}</span>
										{col.sortable !== false && sortConfig?.key === String(col.key) && (
											<span className="text-xs text-white/70">
												{sortConfig.direction === "asc" ? "↑" : "↓"}
											</span>
										)}
									</div>
								</th>
							))}

							{hasActions && (
								<th
									className={`${stickyActionColumn ? "sticky right-0" : ""} border-b border-white/10 bg-white/12 ${compact ? "px-2.5 py-2 text-xs" : "px-4 py-3 text-sm"} text-left font-semibold text-white`}
								>
									Actions
								</th>
							)}
						</tr>
					</thead>

					<tbody>
						{loading ? (
							<tr>
								<td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-4 py-6 text-center">
									<p className="text-white/70">Loading data...</p>
								</td>
							</tr>
						) : sortedData.length === 0 ? (
							<tr>
								<td colSpan={columns.length + (hasActions ? 1 : 0)} className="px-4 py-6 text-center">
									<p className="text-white/70">{emptyMessage}</p>
								</td>
							</tr>
						) : (
							sortedData.map((row, rowIndex) => (
								<tr key={rowIndex} className="group">
									{columns.map((col, columnIndex) => {
										const value = row[col.key];
										const displayValue = col.render ? col.render(value, row) : String(value ?? "—");

										return (
											<td
												key={`${rowIndex}-${String(col.key)}`}
												className={`${compact ? "px-2.5 py-2 text-xs" : "px-4 py-3 text-sm"} border-b border-white/8 bg-white/[0.04] text-white/90 break-words align-top group-hover:bg-white/[0.06] ${columnIndex !== columns.length - 1 || hasActions ? "border-r border-white/10" : ""}`}
												style={{
													width: col.width || "auto",
													minWidth: compact ? "auto" : col.width || "120px",
													maxWidth: compact ? "220px" : col.width || "300px",
												}}
											>
												{displayValue}
											</td>
										);
									})}

									{hasActions && (
										<td
											className={`${stickyActionColumn ? "sticky right-0" : ""} ${compact ? "px-2 py-2" : "px-4 py-3"} border-b border-white/8 bg-white/[0.07] align-top`}
										>
											<div className="flex gap-2">
												{actions.view && (
													<button
														onClick={() => onView?.(row)}
														className={`rounded-lg border border-blue-400/40 bg-blue-500/20 ${compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"} font-semibold text-blue-200 transition hover:bg-blue-500/30`}
														title="View details"
													>
														View
													</button>
												)}

												{actions.edit && (
													<button
														onClick={() => onEdit?.(row)}
														className={`rounded-lg border border-amber-400/40 bg-amber-500/20 ${compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"} font-semibold text-amber-200 transition hover:bg-amber-500/30`}
														title="Edit row"
													>
														Edit
													</button>
												)}

												{actions.delete && (
													<button
														onClick={() => onDelete?.(row)}
														className={`rounded-lg border border-red-400/40 bg-red-500/20 ${compact ? "px-2 py-1 text-[11px]" : "px-2.5 py-1.5 text-xs"} font-semibold text-red-200 transition hover:bg-red-500/30`}
														title="Delete row"
													>
														Delete
													</button>
												)}
											</div>
										</td>
									)}
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{pageInfo && (
				<div className={`mt-4 flex ${compact ? "flex-col gap-2" : "items-center justify-between"} rounded-xl border border-white/15 bg-white/5 px-4 py-3`}>
					<div className={`${compact ? "text-xs" : "text-sm"} text-white/75`}>
						Page {pageInfo.page} of {pageInfo.totalPages} ({pageInfo.total} total)
					</div>
					<div className="flex gap-2">
						<button
							onClick={handlePrevPage}
							disabled={!pageInfo.hasPrevPage}
							className={`rounded-lg border border-white/30 ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-white/10`}
						>
							← Previous
						</button>
						<button
							onClick={handleNextPage}
							disabled={!pageInfo.hasNextPage}
							className={`rounded-lg border border-white/30 ${compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"} font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 hover:bg-white/10`}
						>
							Next →
						</button>
					</div>
				</div>
			)}
		</div>
	);
}
