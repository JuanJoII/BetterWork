import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Project } from "../../../domain/project";
import type { Task, TaskColumn } from "../../../domain/task";
import { useBoardFilters } from "./useBoardFilters";
import { useDesktopTaskDrag } from "./useDesktopTaskDrag";

const PROJECTS: Project[] = [
	{ id: "p1", name: "General", createdAt: "2026-11-01T00:00:00Z" },
	{ id: "p2", name: "API", createdAt: "2026-11-02T00:00:00Z" },
];

const TASKS: Task[] = [
	{
		id: "t1",
		title: "Diseñar API",
		description: "Endpoints Convex",
		priority: "high",
		column: "pendiente",
		projectId: "p2",
		createdAt: "2026-11-03T00:00:00Z",
	},
	{
		id: "t2",
		title: "Escribir docs",
		description: "README principal",
		priority: "low",
		column: "en-proceso",
		projectId: "p1",
		createdAt: "2026-11-04T00:00:00Z",
	},
	{
		id: "t3",
		title: "Sin proyecto",
		description: "Fallback al primero",
		priority: "medium",
		column: "finalizado",
		createdAt: "2026-11-05T00:00:00Z",
	},
];

function FiltersHarness() {
	const {
		setCurrentProjectId,
		setSearchQuery,
		filteredTasks,
		tasksByColumn,
		taskCountByProject,
	} = useBoardFilters(TASKS, PROJECTS);

	return (
		<div>
			<span data-testid="filtered-count">{filteredTasks.length}</span>
			<span data-testid="pendiente-count">{tasksByColumn.pendiente.length}</span>
			<span data-testid="counts">{JSON.stringify(taskCountByProject)}</span>
			<button type="button" onClick={() => setCurrentProjectId("p2")}>
				select-p2
			</button>
			<button type="button" onClick={() => setSearchQuery("convex")}>
				search-convex
			</button>
		</div>
	);
}

function DragHarness({
	onMove,
}: {
	onMove: (taskId: string, col: TaskColumn) => Promise<void>;
}) {
	const { draggingTask, handleDragStart, handleDrop } = useDesktopTaskDrag(
		TASKS,
		onMove,
	);
	return (
		<div>
			<span data-testid="dragging">{draggingTask?.id ?? "none"}</span>
			<button type="button" onClick={() => handleDragStart("t1")}>
				start-t1
			</button>
			<button type="button" onClick={() => void handleDrop("pendiente")}>
				drop-same
			</button>
			<button type="button" onClick={() => void handleDrop("en-proceso")}>
				drop-other
			</button>
		</div>
	);
}

describe("board hooks", () => {
	afterEach(() => {
		cleanup();
	});

	it("filters tasks by project and search query and computes per-project counts", () => {
		window.scrollTo = vi.fn();
		render(<FiltersHarness />);

		expect(screen.getByTestId("filtered-count").textContent).toBe("3");
		expect(screen.getByTestId("pendiente-count").textContent).toBe("1");
		expect(screen.getByTestId("counts").textContent).toBe(
			JSON.stringify({ p2: 1, p1: 2 }),
		);

		fireEvent.click(screen.getByText("select-p2"));
		expect(screen.getByTestId("filtered-count").textContent).toBe("1");
		expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "auto" });

		fireEvent.click(screen.getByText("search-convex"));
		expect(screen.getByTestId("filtered-count").textContent).toBe("1");
	});

	it("tracks desktop dragged task and only moves when dropped on a different column", () => {
		const onMove = vi.fn().mockResolvedValue(undefined);
		render(<DragHarness onMove={onMove} />);

		fireEvent.click(screen.getByText("start-t1"));
		expect(screen.getByTestId("dragging").textContent).toBe("t1");

		fireEvent.click(screen.getByText("drop-same"));
		expect(onMove).not.toHaveBeenCalled();
		expect(screen.getByTestId("dragging").textContent).toBe("none");

		fireEvent.click(screen.getByText("start-t1"));
		fireEvent.click(screen.getByText("drop-other"));
		expect(onMove).toHaveBeenCalledWith("t1", "en-proceso");
	});
});
