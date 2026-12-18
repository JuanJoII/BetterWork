import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";

gsap.registerPlugin(useGSAP);

export function useFocusEntranceAnimation(
	workspaceRef: RefObject<HTMLDivElement | null>,
	activeTaskId: string,
) {
	// Smooth GPU-only top-to-bottom panel entrance (avoids backdrop-filter + clipPath flicker)
	useGSAP(
		() => {
			if (
				typeof window === "undefined" ||
				typeof window.matchMedia !== "function"
			) {
				return;
			}
			const mm = gsap.matchMedia();

			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.fromTo(
					"[data-focus-panel]",
					{
						autoAlpha: 0,
						y: -24,
						scale: 0.985,
					},
					{
						autoAlpha: 1,
						y: 0,
						scale: 1,
						duration: 0.62,
						stagger: 0.1,
						ease: "power3.out",
						clearProps: "transform,opacity,visibility",
					},
				);
			});

			return () => mm.revert();
		},
		{ scope: workspaceRef },
	);

	// Subtle pop when loading a new task onto the timer stage
	useGSAP(
		() => {
			if (
				!activeTaskId ||
				typeof window === "undefined" ||
				typeof window.matchMedia !== "function"
			) {
				return;
			}
			const mm = gsap.matchMedia();
			mm.add("(prefers-reduced-motion: no-preference)", () => {
				gsap.fromTo(
					"[data-active-focus-card]",
					{ autoAlpha: 0, y: -10, scale: 0.96 },
					{
						autoAlpha: 1,
						y: 0,
						scale: 1,
						duration: 0.32,
						ease: "back.out(1.4)",
						overwrite: "auto",
						clearProps: "transform,opacity,visibility",
					},
				);
			});
			return () => mm.revert();
		},
		{
			scope: workspaceRef,
			dependencies: [activeTaskId],
			revertOnUpdate: true,
		},
	);
}
