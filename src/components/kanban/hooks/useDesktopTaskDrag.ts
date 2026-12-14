import { useMemo, useState } from "react";
import type { Task, TaskColumn } from "../../../domain/task";

export function useDesktopTaskDrag(
	tasks: Task[],
	onMoveTaskToColumn: (taskId: string, targetColumn: TaskColumn) => Promise<void>,
) {
	const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

	const draggingTask = useMemo(
		() => tasks.find((t) => t.id === draggingTaskId) ?? null,
		[tasks, draggingTaskId],
	);

	const handleDragStart = (id: string) => {
		setDraggingTaskId(id);
	};

	const handleDragEnd = () => {
		setDraggingTaskId(null);
	};

	const handleDragOver = (e: React.DragEvent) => {
		e.preventDefault();
	};

	const handleDrop = async (column: TaskColumn) => {
		if (!draggingTaskId) return;
		const dragged = tasks.find((t) => t.id === draggingTaskId);
		const targetId = draggingTaskId;
		setDraggingTaskId(null);
		if (dragged && dragged.column === column) return;
		await onMoveTaskToColumn(targetId, column);
	};

	return {
		draggingTask,
		handleDragStart,
		handleDragEnd,
		handleDragOver,
		handleDrop,
	};
}
