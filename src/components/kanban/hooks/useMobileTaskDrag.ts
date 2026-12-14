import { useCallback, useEffect, useRef, useState } from "react";
import { COLUMNS, type Task, type TaskColumn } from "../../../domain/task";
import { useEscapeKey } from "../../../shared/hooks";

export interface DragPoint {
	x: number;
	y: number;
}

export function useMobileTaskDrag(
	tasks: Task[],
	onMoveTaskToColumn: (taskId: string, targetColumn: TaskColumn) => Promise<void>,
) {
	const [activeMobileColumn, setActiveMobileColumn] =
		useState<TaskColumn>("pendiente");
	const [selectedMobileTask, setSelectedMobileTask] = useState<Task | null>(
		null,
	);
	const [mobileDragPos, setMobileDragPos] = useState<DragPoint | null>(null);
	const [touchHoverColumn, setTouchHoverColumn] = useState<TaskColumn | null>(
		null,
	);

	const carouselRef = useRef<HTMLElement>(null);
	const programmaticScrollTimerRef = useRef<number | null>(null);
	const isProgrammaticScrollRef = useRef(false);
	const touchHoverColumnRef = useRef<TaskColumn | null>(null);
	touchHoverColumnRef.current = touchHoverColumn;

	const isMobileDragging =
		selectedMobileTask !== null && mobileDragPos !== null;

	const clearSelection = useCallback(() => {
		setSelectedMobileTask(null);
		setMobileDragPos(null);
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

	// Clean up scroll timer on unmount
	useEffect(() => {
		return () => {
			if (programmaticScrollTimerRef.current !== null) {
				window.clearTimeout(programmaticScrollTimerRef.current);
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

	const handleCarouselScroll = () => {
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
		if (colId && colId !== activeMobileColumn) {
			setActiveMobileColumn(colId);
			clearSelection();
		}
	};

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
		setMobileDragPos(null);
		setTouchHoverColumn(null);
	}, []);

	const startMobileDrag = useCallback((task: Task, x: number, y: number) => {
		setSelectedMobileTask(task);
		setMobileDragPos({ x, y });
		setTouchHoverColumn(null);
	}, []);

	// Track calm drag of the already-focused mobile note into the bottom Drop Dock
	useEffect(() => {
		if (!isMobileDragging || !selectedMobileTask) return;

		const hitTestColumn = (x: number, y: number): TaskColumn | null => {
			const zones = document.querySelectorAll<HTMLElement>(
				"[data-mobile-drop-column]",
			);
			for (const zone of zones) {
				const rect = zone.getBoundingClientRect();
				if (
					x >= rect.left &&
					x <= rect.right &&
					y >= rect.top &&
					y <= rect.bottom
				) {
					return zone.dataset.mobileDropColumn as TaskColumn;
				}
			}
			return null;
		};

		const updatePointer = (x: number, y: number) => {
			setMobileDragPos({ x, y });
			setTouchHoverColumn(hitTestColumn(x, y));
		};

		const handlePointerMove = (e: PointerEvent) => {
			updatePointer(e.clientX, e.clientY);
		};

		const handleTouchMove = (e: TouchEvent) => {
			e.preventDefault();
			const touch = e.touches[0];
			if (!touch) return;
			updatePointer(touch.clientX, touch.clientY);
		};

		const finishDrag = () => {
			const targetCol = touchHoverColumnRef.current;
			setMobileDragPos(null);
			setTouchHoverColumn(null);

			if (targetCol && targetCol !== selectedMobileTask.column) {
				moveSelectedToColumn(targetCol);
			}
		};

		const cancelDrag = () => {
			setMobileDragPos(null);
			setTouchHoverColumn(null);
		};

		window.addEventListener("pointermove", handlePointerMove);
		window.addEventListener("touchmove", handleTouchMove, { passive: false });
		window.addEventListener("pointerup", finishDrag);
		window.addEventListener("pointercancel", cancelDrag);

		return () => {
			window.removeEventListener("pointermove", handlePointerMove);
			window.removeEventListener("touchmove", handleTouchMove);
			window.removeEventListener("pointerup", finishDrag);
			window.removeEventListener("pointercancel", cancelDrag);
		};
	}, [isMobileDragging, selectedMobileTask, moveSelectedToColumn]);

	return {
		carouselRef,
		activeMobileColumn,
		selectedMobileTask,
		mobileDragPos,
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
