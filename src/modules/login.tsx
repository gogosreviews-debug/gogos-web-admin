"use client";

import { useState } from "react";

type LoginData = {
	id: string;
	fullName: string;
	email: string;
	role: number;
	accessToken: string;
	refreshToken: string;
};

type LoginResponse = {
	success: boolean;
	message: string;
	data?: LoginData;
};

export type AuthSession = {
	id: string;
	fullName: string;
	email: string;
	role: number;
	accessToken: string;
	refreshToken: string;
};

type LoginProps = {
	onLoginSuccess: (session: AuthSession) => void;
};

export default function Login({ onLoginSuccess }: LoginProps) {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setErrorMessage(null);
		setIsLoading(true);

		try {
			const response = await fetch("/api/auth/login", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ email, password }),
			});

			const result = (await response.json()) as LoginResponse;

			if (!response.ok || !result.success || !result.data) {
				setErrorMessage(result.message || "Unable to login. Please try again.");
				setIsLoading(false);
				return;
			}

			if (result.data.role !== 10 && result.data.role !== 20) {
				setErrorMessage("This account is not allowed to access this website.");
				setIsLoading(false);
				return;
			}

			onLoginSuccess({
				id: result.data.id,
				fullName: result.data.fullName,
				email: result.data.email,
				role: result.data.role,
				accessToken: result.data.accessToken,
				refreshToken: result.data.refreshToken,
			});
		} catch {
			setErrorMessage("Network error. Please check your connection and retry.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<main className="min-h-screen bg-[#7a1e2b] text-white">
			<div className="mx-auto flex min-h-screen w-full max-w-md items-center px-6 py-10">
				<form
					onSubmit={handleSubmit}
					className="w-full rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur"
				>
					<h1 className="text-2xl font-semibold">Login</h1>
					<p className="mt-2 text-sm text-white/70">Admin and Kitchen access only.</p>

					<div className="mt-6 space-y-4">
						<div>
							<label htmlFor="email" className="mb-2 block text-sm text-white/80">
								Email
							</label>
							<input
								id="email"
								type="email"
                                placeholder="Enter your email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
								className="w-full rounded-lg border border-white/20 bg-white px-3 py-2 text-black outline-none transition focus:border-white/50"
								required
							/>
						</div>

						<div>
							<label htmlFor="password" className="mb-2 block text-sm text-white/80" >
								Password
							</label>
							<div className="relative">
								<input
									id="password"
									type={showPassword ? "text" : "password"}
									placeholder="Enter your password"
									value={password}
									onChange={(event) => setPassword(event.target.value)}
									className="w-full rounded-lg border border-black/20 bg-white px-3 py-2 pr-10 text-black outline-none transition focus:border-white/50"
									required
								/>
								<button
									type="button"
									onClick={() => setShowPassword((previous) => !previous)}
									className="absolute inset-y-0 right-0 flex items-center px-3 text-black/70 hover:text-black"
									aria-label={showPassword ? "Hide password" : "Show password"}
								>
									{showPassword ? (
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											className="h-5 w-5"
										>
											<path d="M3 3l18 18" />
											<path d="M10.58 10.58a2 2 0 1 0 2.83 2.83" />
											<path d="M9.88 5.09A9.77 9.77 0 0 1 12 4c5 0 9 4 10 8a11.8 11.8 0 0 1-3.12 4.91" />
											<path d="M6.61 6.61A11.8 11.8 0 0 0 2 12c1 4 5 8 10 8a9.77 9.77 0 0 0 3.4-.6" />
										</svg>
									) : (
										<svg
											xmlns="http://www.w3.org/2000/svg"
											viewBox="0 0 24 24"
											fill="none"
											stroke="currentColor"
											strokeWidth="2"
											className="h-5 w-5"
										>
											<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8-10-8-10-8Z" />
											<circle cx="12" cy="12" r="3" />
										</svg>
									)}
								</button>
							</div>
						</div>
					</div>

					{errorMessage ? (
						<p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
							{errorMessage}
						</p>
					) : null}

					<button
						type="submit"
						disabled={isLoading}
						className="mt-6 w-full rounded-lg bg-white px-4 py-2 font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60"
					>
						{isLoading ? "Logging in..." : "Login"}
					</button>
				</form>
			</div>
		</main>
	);
}
