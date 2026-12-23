import type { ComponentType } from "react";
import { useEffect, useState } from "react";
import type { SileoPosition } from "sileo";
import { loadSileoModule, onSileoRequested } from "#/shared/lib/sileoLoader";

interface ToasterProps {
	position?: SileoPosition;
	theme?: "light" | "dark" | "system";
}

interface LazyToasterProps {
	position: SileoPosition;
	theme: "light" | "dark";
}

export default function LazyToaster({ position, theme }: LazyToasterProps) {
	const [ToasterComponent, setToasterComponent] =
		useState<ComponentType<ToasterProps> | null>(null);

	useEffect(() => {
		let cancelled = false;
		let started = false;

		const mountToaster = () => {
			if (started || cancelled) return;
			started = true;
			void loadSileoModule()
				.then((mod) => {
					if (!cancelled) {
						setToasterComponent(() => mod.Toaster);
					}
				})
				.catch((err) => {
					console.error("Failed to load Sileo Toaster:", err);
				});
		};

		// Mount immediately if a toast is triggered before idle warmup runs
		const unsubscribe = onSileoRequested(mountToaster);

		// Warm up Sileo quietly after hydration during browser idle time
		const win = window as Window & {
			requestIdleCallback?: (
				cb: () => void,
				opts?: { timeout: number },
			) => number;
			cancelIdleCallback?: (id: number) => void;
		};

		let idleId: number | null = null;
		let timeoutId: number | null = null;

		if (typeof win.requestIdleCallback === "function") {
			idleId = win.requestIdleCallback(mountToaster, { timeout: 2000 });
		} else {
			timeoutId = window.setTimeout(mountToaster, 1200);
		}

		return () => {
			cancelled = true;
			unsubscribe();
			if (idleId !== null && typeof win.cancelIdleCallback === "function") {
				win.cancelIdleCallback(idleId);
			}
			if (timeoutId !== null) {
				window.clearTimeout(timeoutId);
			}
		};
	}, []);

	if (!ToasterComponent) return null;

	return <ToasterComponent position={position} theme={theme} />;
}
