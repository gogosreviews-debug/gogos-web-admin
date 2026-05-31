"use client";

import type { ReactNode } from "react";
import type { AuthSession } from "@/src/modules/login";

export interface NavItem {
	id: string;
	label: string;
	icon: ReactNode;
	visible?: (role: number) => boolean;
}

export interface SidebarProps {
	session: AuthSession;
	navItems: NavItem[];
	activeModule: string;
	onModuleChange: (moduleId: string) => void;
	onLogout: () => void;
	isOpen: boolean;
	onClose: () => void;
}

export default function Sidebar({
	session,
	navItems,
	activeModule,
	onModuleChange,
	onLogout,
	isOpen,
	onClose,
}: SidebarProps) {
	const visibleItems = navItems.filter((item) => !item.visible || item.visible(session.role));

	const handleItemClick = (moduleId: string) => {
		onModuleChange(moduleId);
		onClose();
	};

	return (
		<>
			{isOpen ? <div className="fixed inset-0 z-30 bg-black/55 md:hidden" onClick={onClose} /> : null}

			<aside
				className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-[280px] border-r border-white/15 bg-gradient-to-b from-[#7a1e2b] to-[#5d1621] shadow-2xl shadow-black/30 transition-transform duration-300 md:static md:top-0 md:h-screen md:w-72 md:translate-x-0 ${
					isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
				}`}
			>
				<div className="flex h-full flex-col">
					<div className="flex items-center justify-between border-b border-white/10 px-4 py-4 md:px-6">
						<div>
							<h2 className="text-lg font-bold text-white">GoGo&apos;s</h2>
							<p className="text-xs text-white/65">Admin Portal</p>
						</div>
						<button
							type="button"
							onClick={onClose}
							className="rounded-xl border border-white/15 bg-white/10 p-2 text-white transition hover:bg-white/20 md:hidden"
							aria-label="Close sidebar"
						>
							<svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
							</svg>
						</button>
					</div>

					<div className="border-b border-white/10 px-4 py-4 md:px-6">
						<p className="text-xs uppercase tracking-[0.2em] text-white/60">Logged in as</p>
						<p className="mt-1 truncate font-semibold text-white">{session.fullName}</p>
						<p className="truncate text-xs text-white/75">{session.email}</p>
						<div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-300/40 bg-emerald-300/15 px-3 py-1 text-xs font-semibold text-emerald-100">
							<span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
							{session.role === 10 ? "Admin" : "Kitchen"}
						</div>
					</div>

					<nav className="flex-1 overflow-y-auto px-3 py-4 md:px-4">
						<ul className="space-y-2">
							{visibleItems.map((item) => (
								<li key={item.id}>
									<button
										type="button"
										onClick={() => handleItemClick(item.id)}
										className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-medium transition ${
											activeModule === item.id
												? "border-white/30 bg-white/15 text-white shadow-lg shadow-black/10"
												: "border-transparent bg-white/0 text-white/78 hover:border-white/10 hover:bg-white/10 hover:text-white"
										}`}
									>
										<span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
											{item.icon}
										</span>
										<span className="truncate">{item.label}</span>
									</button>
								</li>
							))}
						</ul>
					</nav>

					<div className="border-t border-white/10 p-3 md:p-4">
						<button
							type="button"
							onClick={onLogout}
							className="flex w-full items-center justify-center gap-2 rounded-2xl border border-red-400/35 bg-red-500/15 px-4 py-3 text-sm font-semibold text-red-100 transition hover:bg-red-500/25"
						>
							<svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
								<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
							</svg>
							Logout
						</button>
					</div>
				</div>
			</aside>
		</>
	);
}
