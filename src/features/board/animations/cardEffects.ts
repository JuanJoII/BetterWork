import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import type { RefObject } from "react";
import { dispatchShockwave } from "../components/ShockwaveWrapper";

gsap.registerPlugin(useGSAP);

type ConfettiModule = typeof import("canvas-confetti");
type ConfettiFn = ConfettiModule;
let confettiPromise: Promise<ConfettiFn> | null = null;

function loadConfetti(): Promise<ConfettiFn> {
	if (!confettiPromise) {
		confettiPromise = import("canvas-confetti").then((mod) => {
			const resolved = mod as ConfettiModule & { default?: ConfettiFn };
			return resolved.default ?? resolved;
		});
	}
	return confettiPromise;
}

export function useColumnRevealAnimation(
	boardRef: RefObject<HTMLDivElement | null>,
	currentProjectId: string,
) {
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
					"[data-kanban-column]",
					{
						autoAlpha: 0,
						y: -18,
						clipPath: "inset(0% 0% 100% 0% round 1.5rem)",
					},
					{
						autoAlpha: 1,
						y: 0,
						clipPath: "inset(0% 0% 0% 0% round 1.5rem)",
						duration: 0.55,
						stagger: 0.08,
						ease: "power3.out",
						overwrite: "auto",
						clearProps: "clipPath,transform,opacity,visibility",
					},
				);
			});

			return () => mm.revert();
		},
		{
			scope: boardRef,
			dependencies: [currentProjectId],
			revertOnUpdate: true,
		},
	);
}

export function restoreCardVisual(cardEl: HTMLElement | null) {
	if (!cardEl) return;
	gsap.killTweensOf(cardEl);
	gsap.set(cardEl, { scale: 1, opacity: 1 });
}

interface AnimateCardExitOptions {
	onComplete: () => void;
	withConfetti?: boolean;
	shouldAbort?: () => boolean;
}

export function animateCardExit(
	cardEl: HTMLElement | null,
	taskId: string,
	{ onComplete, withConfetti = false, shouldAbort }: AnimateCardExitOptions,
) {
	if (!cardEl) {
		onComplete();
		return;
	}

	gsap.to(cardEl, {
		scale: 0.1,
		opacity: 0,
		duration: 0.16,
		ease: "power2.in",
		onComplete,
	});

	window.setTimeout(() => {
		if (shouldAbort?.()) return;

		const rect = cardEl.getBoundingClientRect();
		const centerX = rect.left + rect.width / 2;
		const centerY = rect.top + rect.height / 2;
		dispatchShockwave(centerX, centerY, taskId);

		if (withConfetti && typeof window !== "undefined") {
			const origin = {
				x: centerX / window.innerWidth,
				y: centerY / window.innerHeight,
			};
			void loadConfetti()
				.then((confetti) => {
					if (shouldAbort?.()) return;
					confetti({
						particleCount: 45,
						spread: 70,
						origin,
						colors: ["#39fc23", "#a78bfa", "#3b82f6", "#f59e0b", "#ec4899"],
						ticks: 180,
						gravity: 1.1,
						scalar: 0.85,
						disableForReducedMotion: true,
					});
				})
				.catch((err) => {
					console.error("Failed to load canvas-confetti:", err);
				});
		}
	}, 80);
}
