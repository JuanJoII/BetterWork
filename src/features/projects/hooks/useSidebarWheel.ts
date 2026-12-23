import { type RefObject, useEffect, useRef } from "react";
import type { ArcListItem } from "../components/ArcList";

interface UseSidebarWheelOptions {
	sidebarRef: RefObject<HTMLElement | null>;
	items: ArcListItem[];
	activeIndex: number;
	isDisabled: boolean;
	enabled?: boolean;
	onSelectProject: (id: string) => void;
}

const WHEEL_THRESHOLD_PX = 24;
const WHEEL_STEP_COOLDOWN_MS = 130;

export function useSidebarWheel({
	sidebarRef,
	items,
	activeIndex,
	isDisabled,
	enabled = true,
	onSelectProject,
}: UseSidebarWheelOptions) {
	const wheelAccRef = useRef(0);
	const lastStepRef = useRef(0);
	const latestRef = useRef({
		items,
		activeIndex,
		isDisabled,
		onSelectProject,
	});
	latestRef.current = { items, activeIndex, isDisabled, onSelectProject };

	useEffect(() => {
		if (!enabled) return;
		const el = sidebarRef.current;
		if (!el) return;

		const handleSidebarWheel = (e: WheelEvent) => {
			const {
				items: currentItems,
				activeIndex: currentIdx,
				isDisabled: disabled,
				onSelectProject: selectProject,
			} = latestRef.current;

			// Always prevent page scroll while pointer is anywhere over the sidebar
			e.preventDefault();

			if (disabled || currentItems.length <= 1) return;

			const now = Date.now();
			if (now - lastStepRef.current < WHEEL_STEP_COOLDOWN_MS) {
				return;
			}

			wheelAccRef.current += e.deltaY;
			if (Math.abs(wheelAccRef.current) >= WHEEL_THRESHOLD_PX) {
				const direction = wheelAccRef.current > 0 ? 1 : -1;
				wheelAccRef.current = 0;

				const nextIdx = Math.min(
					Math.max(currentIdx + direction, 0),
					currentItems.length - 1,
				);

				if (nextIdx !== currentIdx) {
					lastStepRef.current = now;
					selectProject(currentItems[nextIdx].id);
				}
			}
		};

		el.addEventListener("wheel", handleSidebarWheel, { passive: false });
		return () => {
			el.removeEventListener("wheel", handleSidebarWheel);
		};
	}, [sidebarRef, enabled]);
}
