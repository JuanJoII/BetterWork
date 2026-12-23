import gsap from "gsap";
import { useEffect, useRef } from "react";

interface ShockwaveWrapperProps {
	id: string;
	children: React.ReactNode;
}

const MAX_SHOCKWAVE_DISTANCE = 900;
const registeredCards = new Map<string, HTMLDivElement>();

export const dispatchShockwave = (x: number, y: number, originId: string) => {
	if (typeof window === "undefined") return;
	if (
		typeof window.matchMedia === "function" &&
		window.matchMedia("(prefers-reduced-motion: reduce)").matches
	) {
		return;
	}

	// Phase 1: Batch all DOM geometry reads together to prevent layout thrashing
	const pushes: Array<{
		element: HTMLDivElement;
		forceX: number;
		forceY: number;
	}> = [];

	for (const [cardId, element] of registeredCards) {
		if (cardId === originId || !element.isConnected) continue;

		const rect = element.getBoundingClientRect();
		const dx = rect.left + rect.width / 2 - x;
		const dy = rect.top + rect.height / 2 - y;
		const distance = Math.hypot(dx, dy);

		if (distance > 0 && distance < MAX_SHOCKWAVE_DISTANCE) {
			const force = (1 - distance / MAX_SHOCKWAVE_DISTANCE) * 40;
			const angle = Math.atan2(dy, dx);
			pushes.push({
				element,
				forceX: Math.cos(angle) * force,
				forceY: Math.sin(angle) * force,
			});
		}
	}

	// Phase 2: Batch all GSAP writes and promote will-change only for the duration of the wave
	for (const { element, forceX, forceY } of pushes) {
		gsap.killTweensOf(element);
		gsap.set(element, { willChange: "transform" });

		gsap
			.timeline({
				onComplete: () => {
					gsap.set(element, { clearProps: "willChange,transform" });
				},
			})
			.to(element, {
				x: forceX,
				y: forceY,
				duration: 0.08,
				ease: "power2.out",
			})
			.to(element, {
				x: 0,
				y: 0,
				duration: 0.45,
				ease: "elastic.out(0.85, 0.55)",
			});
	}
};

export default function ShockwaveWrapper({
	id,
	children,
}: ShockwaveWrapperProps) {
	const elementRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const element = elementRef.current;
		if (!element) return;

		registeredCards.set(id, element);
		return () => {
			if (registeredCards.get(id) === element) {
				registeredCards.delete(id);
			}
			gsap.killTweensOf(element);
		};
	}, [id]);

	return <div ref={elementRef}>{children}</div>;
}
