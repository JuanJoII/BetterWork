import { useCallback, useEffect, useRef, useState } from "react";
import { COLUMNS, type Task, type TaskColumn } from "#/domain/task";
import { useEscapeKey } from "#/shared/hooks";

export interface DragPoint {
	x: number;
	y: number;
}

interface DropZoneBounds {
	column: TaskColumn;
	left: number;
	right: number;
	top: number;
	bottom: number;
}

export function formatDragGhostTransform(x: number, y: number): string {
	return `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) rotate(-2deg) scale(1.04)`;
}

export function useMobileTaskDrag(
	tasks: Task[],
	onMoveTaskToColumn: (
		taskId: string,
		targetColumn: TaskColumn,
	) => Promise<void>,
) {
	const [activeMobileColumn, setActiveMobileColumn] =
		useState<TaskColumn>("pendiente");
	const [selectedMobileTask, setSelectedMobileTask] = useState<Task | null>(
		null,
	);
	const [isMobileDragging, setIsMobileDragging] = useState(false);
	const [touchHoverColumn, setTouchHoverColumn] = useState<TaskColumn | null>(
		null,
	);

	const carouselRef = useRef<HTMLElement>(null);
	const dragGhostRef = useRef<HTMLDivElement>(null);
	const initialDragPosRef = useRef<DragPoint | null>(null);
	const programmaticScrollTimerRef = useRef<number | null>(null);
	const scrollRafRef = useRef<number | null>(null);
	const isProgrammaticScrollRef = useRef(false);
	const activeMobileColumnRef = useRef<TaskColumn>(activeMobileColumn);
	activeMobileColumnRef.current = activeMobileColumn;
	const touchHoverColumnRef = useRef<TaskColumn | null>(null);
	touchHoverColumnRef.current = touchHoverColumn;

	const clearSelection = useCallback(() => {
		setSelectedMobileTask(null);
		setIsMobileDragging(false);
		initialDragPosRef.current = null;
		setTouchHoverColumn(null);
	}, []);

	// Keep selectedMobileTask synced if task was updated/deleted externally
	useEffect(() => {
		if (!selectedMobileTask) return;
		const latest = tasks.find((t) => t.id === selectedMobileTask.id);
		if (!latest) {
			clearSelection();
		} else if (latest !== selectedMobileTask) {
			setSelectedMobileTask(latest);
		}
	}, [tasks, selectedMobileTask, clearSelection]);

	useEscapeKey(selectedMobileTask !== null, clearSelection);

	// Clean up timers and rAF callbacks on unmount
	useEffect(() => {
		return () => {
			if (programmaticScrollTimerRef.current !== null) {
				window.clearTimeout(programmaticScrollTimerRef.current);
			}
			if (scrollRafRef.current !== null) {
				window.cancelAnimationFrame(scrollRafRef.current);
			}
		};
	}, []);

	const scrollToMobileColumn = useCallback((colId: TaskColumn) => {
		const idx = COLUMNS.findIndex((c) => c.id === colId);
		if (idx < 0) return;
		setActiveMobileColumn(colId);
		const el = carouselRef.current;
		if (!el) return;

		isProgrammaticScrollRef.current = true;
		if (programmaticScrollTimerRef.current !== null) {
			window.clearTimeout(programmaticScrollTimerRef.current);
		}
		const targetCard = el.children[idx] as HTMLElement | undefined;
		if (targetCard) {
			el.scrollTo({ left: targetCard.offsetLeft, behavior: "smooth" });
		}
		programmaticScrollTimerRef.current = window.setTimeout(() => {
			isProgrammaticScrollRef.current = false;
			programmaticScrollTimerRef.current = null;
		}, 420);
	}, []);

	const selectMobileColumn = useCallback(
		(colId: TaskColumn) => {
			clearSelection();
			scrollToMobileColumn(colId);
		},
		[clearSelection, scrollToMobileColumn],
	);

	const handleCarouselScroll = useCallback(() => {
		if (isProgrammaticScrollRef.current || scrollRafRef.current !== null) {
			return;
		}
		scrollRafRef.current = window.requestAnimationFrame(() => {
			scrollRafRef.current = null;
			if (isProgrammaticScrollRef.current) return;
			const el = carouselRef.current;
			if (!el || el.clientWidth <= 0) return;
			// Only sync when in horizontal carousel layout (< md)
			if (el.scrollWidth <= el.clientWidth + 8) return;
			const idx = Math.min(
				COLUMNS.length - 1,
				Math.max(0, Math.round(el.scrollLeft / el.clientWidth)),
			);
			const colId = COLUMNS[idx]?.id;
			if (colId && colId !== activeMobileColumnRef.current) {
				setActiveMobileColumn(colId);
				clearSelection();
			}
		});
	}, [clearSelection]);

	const moveSelectedToColumn = useCallback(
		(targetColumn: TaskColumn) => {
			if (!selectedMobileTask || selectedMobileTask.column === targetColumn) {
				return;
			}
			const taskId = selectedMobileTask.id;
			if (
				typeof navigator !== "undefined" &&
				typeof navigator.vibrate === "function"
			) {
				navigator.vibrate(10);
			}
			clearSelection();
			void onMoveTaskToColumn(taskId, targetColumn);
			scrollToMobileColumn(targetColumn);
		},
		[
			selectedMobileTask,
			clearSelection,
			onMoveTaskToColumn,
			scrollToMobileColumn,
		],
	);

	const toggleSelectTask = useCallback((task: Task) => {
		setSelectedMobileTask((prev) => (prev?.id === task.id ? null : task));
		setIsMobileDragging(false);
		initialDragPosRef.current = null;
		setTouchHoverColumn(null);
	}, []);

	const startMobileDrag = useCallback((task: Task, x: number, y: number) => {
		initialDragPosRef.current = { x, y };
		setSelectedMobileTask(task);
		setIsMobileDragging(true);
		setTouchHoverColumn(null);
	}, []);

	// Track calm drag of the already-focused mobile note into the bottom Drop Dock
	// Moves the ghost via ref transform inside rAF (0 React re-renders per pixel)
	useEffect(() => {
		if (!isMobileDragging || !selectedMobileTask) return;

		let cachedZones: DropZoneBounds[] = [];
		const readDropZones = (): DropZoneBounds[] => {
			const nodes = document.querySelectorAll<HTMLElement>(
				"[data-mobile-drop-column]",
			);
			const zones: DropZoneBounds[] = [];
			for (const node of nodes) {
				const col = node.dataset.mobileDropColumn as TaskColumn | undefined;
				if (!col) continue;
				const rect = node.getBoundingClientRect();
				zones.push({
					column: col,
					left: rect.left,
					right: rect.right,
					top: rect.top,
					bottom: rect.bottom,
				});
			}
			return zones;
		};

		cachedZones = readDropZones();

		const hitTestColumn = (x: number, y: number): TaskColumn | null => {
			if (cachedZones.length === 0) {
				cachedZones = readDropZones();
			}
			for (const zone of cachedZones) {
				if (
					x >= zone.left &&
					x <= zone.right &&
					y >= zone.top &&
					y <= zone.bottom
				) {
					return zone.column;
				}
			}
			return null;
		};

		let pendingPoint: DragPoint | null = null;
		let dragRafId: number | null = null;

		const flushPointerUpdate = () => {
			dragRafId = null;
			if (!pendingPoint) return;
			const { x, y } = pendingPoint;
			pendingPoint = null;

			if (dragGhostRef.current) {
				dragGhostRef.current.style.transform = formatDragGhostTransform(x, y);
			}

			const hovered = hitTestColumn(x, y);
			if (hovered !== touchHoverColumnRef.current) {
				touchHoverColumnRef.current = hovered;
				setTouchHoverColumn(hovered);
			}
		};

		const handlePointerMove = (e: PointerEvent) => {
			pendingPoint = { x: e.clientX, y: e.clientY };
			if (dragRafId === null) {
				dragRafId = window.requestAnimationFrame(flushPointerUpdate);
			}
		};

		// Keep touchmove solely to block native page scrolling without duplicating coordinate updates
		const handleTouchMove = (e: TouchEvent) => {
			e.preventDefault();
		};

		const finishDrag = () => {
			const targetCol = touchHoverColumnRef.current;
			setIsMobileDragging(false);
			initialDragPosRef.current = null;
			setTouchHoverColumn(null);

			if (targetCol && targetCol !== selectedMobileTask.column) {
				moveSelectedToColumn(targetCol);
			}
		};

		const cancelDrag = () => {
			setIsMobileDragging(false);
			initialDragPosRef.current = null;
			setTouchHoverColumn(null);
		};

		window.addEventListener("pointermove", handlePointerMove, {
			passive: true,
		});
		window.addEventListener("touchmove", handleTouchMove, { passive: false });
		window.addEventListener("pointerup", finishDrag);
		window.addEventListener("pointercancel", cancelDrag);

		return () => {
			if (dragRafId !== null) {
				window.cancelAnimationFrame(dragRafId);
			}
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("touchmove", handleTouchMove);
			window.removeEventListener("pointerup", finishDrag);
			window.removeEventListener("pointercancel", cancelDrag);
		};
	}, [isMobileDragging, selectedMobileTask, moveSelectedToColumn]);

	return {
		carouselRef,
		dragGhostRef,
		initialDragPos: initialDragPosRef.current,
		activeMobileColumn,
		selectedMobileTask,
		touchHoverColumn,
		isMobileDragging,
		clearSelection,
		toggleSelectTask,
		startMobileDrag,
		selectMobileColumn,
		handleCarouselScroll,
		moveSelectedToColumn,
	};
}
