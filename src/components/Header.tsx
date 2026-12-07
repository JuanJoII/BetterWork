import { useAuthActions } from "@convex-dev/auth/react";
import { Link } from "@tanstack/react-router";
import { useConvexAuth } from "convex/react";
import {
	Compass,
	HelpCircle,
	LayoutGrid,
	LogOut,
	Timer,
	X,
	Zap,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ThemeToggle from "./ThemeToggle";

export default function Header() {
	const { isAuthenticated } = useConvexAuth();
	const { signOut } = useAuthActions();
	const [showGuide, setShowGuide] = useState(false);
	const guideRef = useRef<HTMLDivElement>(null);

	// Close help guide when clicking outside or pressing Escape
	useEffect(() => {
		if (!showGuide) return;
		function handleClickOutside(event: MouseEvent) {
			if (
				guideRef.current &&
				!guideRef.current.contains(event.target as Node)
			) {
				setShowGuide(false);
			}
		}
		function handleKeyDown(event: KeyboardEvent) {
			if (event.key === "Escape") {
				setShowGuide(false);
			}
		}
		document.addEventListener("mousedown", handleClickOutside);
		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [showGuide]);

	return (
		<>
			<header className="sticky top-3 md:top-4 z-50 mx-auto w-[calc(100%-1.5rem)] sm:w-[calc(100%-2rem)] max-w-6xl">
				<nav
					aria-label="Navegación principal"
					className="relative flex items-center justify-between gap-x-3 py-2.5 px-4 sm:px-6 rounded-full border border-[var(--line)] bg-white/85 dark:bg-slate-900/70 backdrop-blur-md shadow-lg shadow-slate-900/5 dark:shadow-xl dark:shadow-black/25"
				>
					<h1 className="m-0 flex-shrink-0 text-base font-black tracking-tight">
						<Link
							to="/"
							className="text-purple-700 hover:text-amber-600 dark:text-purple-400 dark:hover:text-yellow-400 transition no-underline font-serif font-black text-lg sm:text-xl"
						>
							BetterWork
						</Link>
					</h1>

					{/* Centered Navigation Links (Desktop & Tablet >= md) */}
					{isAuthenticated && (
						<div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-5 text-sm font-semibold">
							<Link
								to="/"
								className="nav-link"
								activeProps={{ className: "nav-link is-active" }}
							>
								Tablero
							</Link>
							<Link
								to="/focus"
								className="nav-link"
								activeProps={{ className: "nav-link is-active" }}
							>
								Focus
							</Link>
							<Link
								to="/dailys"
								className="nav-link"
								activeProps={{ className: "nav-link is-active" }}
							>
								Dailys
							</Link>
						</div>
					)}

					<div className="flex items-center gap-1 sm:gap-1.5">
						{/* Workspace Help Tooltip Trigger */}
						<div className="relative" ref={guideRef}>
							<button
								type="button"
								onClick={() => setShowGuide(!showGuide)}
								className="rounded-xl p-2 text-[var(--sea-ink-soft)] transition hover:bg-[var(--link-bg-hover)] hover:text-[var(--sea-ink)] cursor-pointer border-none bg-transparent"
								aria-label="Workspace Guide"
								aria-expanded={showGuide}
							>
								<HelpCircle className="h-5 w-5" />
							</button>

							{showGuide && (
								<div className="absolute right-0 mt-2 w-[min(20rem,calc(100vw-2rem))] z-[100] rounded-2xl border border-[var(--line)] bg-[var(--surface-strong)] p-5 shadow-xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
									<div className="flex items-center justify-between border-b border-[var(--line)] pb-2 mb-3">
										<div className="flex items-center gap-1.5 text-[var(--sea-ink)]">
											<Compass className="h-4 w-4 text-[var(--lagoon)]" />
											<span className="text-xs font-extrabold uppercase tracking-wider">
												BetterWork Guide
											</span>
										</div>
										<button
											type="button"
											onClick={() => setShowGuide(false)}
											aria-label="Cerrar guía"
											className="rounded-lg p-1 text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)] cursor-pointer border-none bg-transparent"
										>
											<X className="h-4 w-4" />
										</button>
									</div>
									<ul className="m-0 list-decimal pl-4 space-y-2 text-xs leading-relaxed text-[var(--sea-ink-soft)] font-medium">
										<li>
											Organiza tu flujo en 3 columnas:{" "}
											<strong>Pendiente</strong>, <strong>En Proceso</strong> y{" "}
											<strong>Finalizado</strong>.
										</li>
										<li>
											Pulsa <strong>"Focus"</strong> en una tarjeta o cárgala en
											la vista <strong>Focus</strong> para iniciar tu sesión.
										</li>
										<li>
											Arrastra las notas en escritorio, o en móvil desliza entre
											columnas, usa el botón de avance o mantén presionada una
											nota para moverla.
										</li>
										<li>
											La prioridad se refleja con colores: verde (baja),
											amarillo (media), rojo (urgente) y morado para tus Dailys.
										</li>
									</ul>
								</div>
							)}
						</div>

						<ThemeToggle />
						{isAuthenticated && (
							<button
								type="button"
								onClick={() => signOut()}
								className="rounded-xl p-2 text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition hover:bg-red-500/10 flex items-center justify-center cursor-pointer border-none bg-transparent"
								title="Cerrar Sesión"
								aria-label="Cerrar Sesión"
							>
								<LogOut className="h-5 w-5" />
							</button>
						)}
					</div>
				</nav>
			</header>

			{/* Mobile Floating Bottom Navigation Dock (< md) */}
			{isAuthenticated && (
				<nav
					aria-label="Navegación móvil"
					className="md:hidden fixed bottom-3 inset-x-3 z-40 mx-auto max-w-sm rounded-2xl border border-[var(--line)] bg-white/90 dark:bg-slate-900/85 p-1.5 backdrop-blur-xl shadow-lg shadow-slate-900/10 dark:shadow-2xl dark:shadow-black/45"
				>
					<div className="grid grid-cols-3 gap-1">
						<Link
							to="/"
							className="mobile-nav-link"
							activeProps={{ className: "mobile-nav-link is-active" }}
						>
							<LayoutGrid className="h-4 w-4" />
							<span>Tablero</span>
						</Link>
						<Link
							to="/focus"
							className="mobile-nav-link"
							activeProps={{ className: "mobile-nav-link is-active" }}
						>
							<Timer className="h-4 w-4" />
							<span>Focus</span>
						</Link>
						<Link
							to="/dailys"
							className="mobile-nav-link"
							activeProps={{ className: "mobile-nav-link is-active" }}
						>
							<Zap className="h-4 w-4" />
							<span>Dailys</span>
						</Link>
					</div>
				</nav>
			)}
		</>
	);
}
