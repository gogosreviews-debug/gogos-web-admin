"use client";

import { useEffect, useState } from "react";
import type { AuthSession } from "@/src/modules/login";

type DashboardProps = {
	session: AuthSession;
	onLogout: () => void;
};

type DashboardData = {
	totalReviews: number;
	overallAverageRating: number;
	averageRatingBreakdown: {
		overallExperience: number;
		foodQuality: number;
		service: number;
		ambiance: number;
		environment: number;
	};
};

type DashboardResponse = {
	success: boolean;
	data?: DashboardData;
	message?: string;
};

function getRoleName(role: number) {
	if (role === 10) {
		return "Admin";
	}

	if (role === 20) {
		return "Kitchen";
	}

	return "Unknown";
}

export default function Dashboard({ session, onLogout }: DashboardProps) {
	const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
	const [isLoading, setIsLoading] = useState(true);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		const loadDashboard = async () => {
			setIsLoading(true);
			setErrorMessage(null);

			try {
				const response = await fetch("/api/dashboard", {
					method: "GET",
					headers: {
						Authorization: `Bearer ${session.accessToken}`,
					},
					cache: "no-store",
				});

				const result = (await response.json()) as DashboardResponse;

				if (!response.ok || !result.success || !result.data) {
					setErrorMessage(result.message || "Unable to load dashboard data.");
					setIsLoading(false);
					return;
				}

				setDashboardData(result.data);
			} catch {
				setErrorMessage("Network error. Please check your connection and retry.");
			} finally {
				setIsLoading(false);
			}
		};

		void loadDashboard();
	}, [session.accessToken]);

	const ratingItems = dashboardData
		? [
				{ label: "Overall Experience", value: dashboardData.averageRatingBreakdown.overallExperience, color: "bg-emerald-400" },
				{ label: "Food Quality", value: dashboardData.averageRatingBreakdown.foodQuality, color: "bg-yellow-300" },
				{ label: "Service", value: dashboardData.averageRatingBreakdown.service, color: "bg-blue-300" },
				{ label: "Ambiance", value: dashboardData.averageRatingBreakdown.ambiance, color: "bg-pink-300" },
				{ label: "Environment", value: dashboardData.averageRatingBreakdown.environment, color: "bg-violet-300" },
			]
		: [];

	const overallPercent = dashboardData
		? Math.max(0, Math.min((dashboardData.overallAverageRating / 5) * 100, 100))
		: 0;

	return (
		<main className="min-h-screen bg-[#7a1e2b] text-white">
			<div className="mx-auto w-full max-w-6xl px-5 py-8 md:px-8 md:py-10">
				<div className="rounded-3xl border border-white/15 bg-white/10 p-5 shadow-2xl shadow-black/30 backdrop-blur md:p-8">
					<div className="flex flex-wrap items-center justify-between gap-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/70">GoGo&apos;s Insights</p>
							<h1 className="mt-1 text-2xl font-bold md:text-3xl">Dashboard</h1>
						</div>
						<button
							type="button"
							onClick={onLogout}
							className="rounded-xl border border-white/35 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/15"
						>
							Logout
						</button>
					</div>

					<div className="mt-6 grid gap-4 md:grid-cols-3">
						<div className="rounded-2xl border border-white/15 bg-white/5 p-4">
							<p className="text-xs uppercase tracking-[0.18em] text-white/60">User</p>
							<p className="mt-2 text-lg font-semibold text-white">{session.fullName}</p>
							<p className="text-sm text-white/75">{session.email}</p>
						</div>
						<div className="rounded-2xl border border-white/15 bg-white/5 p-4">
							<p className="text-xs uppercase tracking-[0.18em] text-white/60">Role</p>
							<p className="mt-2 text-lg font-semibold text-white">{getRoleName(session.role)}</p>
							<p className="text-sm text-white/75">Access Code: {session.role}</p>
						</div>
						<div className="rounded-2xl border border-white/15 bg-gradient-to-br from-white/15 to-white/5 p-4">
							<p className="text-xs uppercase tracking-[0.18em] text-white/60">Status</p>
							<p className="mt-2 inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-300/20 px-3 py-1 text-sm font-semibold text-emerald-100">
								<span className="h-2 w-2 rounded-full bg-emerald-300" />
								Authenticated
							</p>
						</div>
					</div>

					<div className="mt-7 rounded-2xl border border-white/15 bg-white/5 p-4 md:p-5">
						<h2 className="text-lg font-semibold md:text-xl">Review Analytics</h2>
						<p className="mt-1 text-sm text-white/70">Live summary from dashboard metrics endpoint.</p>

						{isLoading ? (
							<div className="mt-4 space-y-3">
								<div className="h-20 animate-pulse rounded-xl bg-white/10" />
								<div className="h-20 animate-pulse rounded-xl bg-white/10" />
								<div className="h-48 animate-pulse rounded-xl bg-white/10" />
							</div>
						) : errorMessage ? (
							<p className="mt-4 rounded-xl border border-red-400/30 bg-red-500/15 px-4 py-3 text-sm text-red-100">
								{errorMessage}
							</p>
						) : dashboardData ? (
							<div className="mt-5 space-y-5">
								<div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
									<div className="rounded-2xl border border-white/15 bg-gradient-to-br from-amber-200/25 to-yellow-300/10 p-4">
										<p className="text-xs uppercase tracking-[0.18em] text-white/70">Total Reviews</p>
										<p className="mt-2 text-3xl font-bold text-white">{dashboardData.totalReviews}</p>
									</div>
									<div className="rounded-2xl border border-white/15 bg-gradient-to-br from-sky-300/25 to-blue-300/10 p-4">
										<p className="text-xs uppercase tracking-[0.18em] text-white/70">Overall Rating</p>
										<p className="mt-2 text-3xl font-bold text-white">{dashboardData.overallAverageRating.toFixed(2)}</p>
										<p className="text-xs text-white/75">out of 5.00</p>
									</div>
									<div className="rounded-2xl border border-white/15 bg-gradient-to-br from-emerald-300/25 to-emerald-300/10 p-4 sm:col-span-2 xl:col-span-1">
										<p className="text-xs uppercase tracking-[0.18em] text-white/70">Performance</p>
										<p className="mt-2 text-3xl font-bold text-white">{overallPercent.toFixed(0)}%</p>
										<p className="text-xs text-white/75">Based on overall average rating</p>
									</div>
								</div>

								<div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
									<div className="rounded-2xl border border-white/15 bg-white/5 p-4">
										<p className="text-sm font-semibold text-white">Rating Breakdown</p>
										<div className="mt-4 space-y-3">
											{ratingItems.map((item) => {
												const width = `${Math.max(0, Math.min((item.value / 5) * 100, 100)).toFixed(0)}%`;

												return (
													<div key={item.label} className="space-y-1.5">
														<div className="flex items-center justify-between text-sm">
															<span className="text-white/85">{item.label}</span>
															<span className="font-semibold text-white">{item.value.toFixed(2)}</span>
														</div>
														<div className="h-2.5 rounded-full bg-white/15">
															<div className={`h-2.5 rounded-full ${item.color}`} style={{ width }} />
														</div>
													</div>
												);
											})}
										</div>
									</div>

									<div className="rounded-2xl border border-white/15 bg-white/5 p-4">
										<p className="text-sm font-semibold text-white">Overall Score Chart</p>
										<div className="mt-5 flex flex-col items-center justify-center">
											<div
												className="flex h-40 w-40 items-center justify-center rounded-full"
												style={{
													background: `conic-gradient(#fde047 ${overallPercent}%, rgba(255,255,255,0.15) ${overallPercent}% 100%)`,
												}}
											>
												<div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-[#7a1e2b]">
													<p className="text-3xl font-bold text-white">{dashboardData.overallAverageRating.toFixed(2)}</p>
													<p className="text-xs text-white/70">of 5.00</p>
												</div>
											</div>
											<p className="mt-4 text-sm text-white/75">Circular score view for fast visibility.</p>
										</div>
									</div>
								</div>
							</div>
						) : null}
					</div>
				</div>
			</div>
		</main>
	);
}
