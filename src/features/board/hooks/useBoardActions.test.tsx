import {
	cleanup,
	fireEvent,
	render,
	screen,
	waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Task, TaskColumn, TaskPriority } from "#/domain/task";
import { STORAGE_KEYS } from "#/shared/lib/storageKeys";
import type { Id } from "../../../../convex/_generated/dataModel";
import { useBoardActions } from "./useBoardActions";

const { mockNavigate, mockSileo } = vi.hoisted(() => ({
	mockNavigate: vi.fn(),
	mockSileo: {
		success: vi.fn(() => "toast-id"),
		error: vi.fn(() => "toast-id"),
		dismiss: vi.fn(),
	},
}));

vi.mock("@tanstack/react-router", () => ({
	useNavigate: () => mockNavigate,
}));

vi.mock("sileo", () => ({
	sileo: mockSileo,
}));

const SAMPLE_TASKS: Task[] = [
	{
		id: "t1",
		title: "Implementar hook",
		description: "Extraer lógica",
		priority: "medium",
		column: "pendiente",
		projectId: "p1",
		createdAt: "2026-11-01T00:00:00Z",
	},
];

interface HarnessProps {
	updateColumnMutation: (args: {
		id: Id<"tasks">;
		column: TaskColumn;
	}) => Promise<null>;
	createTaskMutation: (args: {
		title: string;
		description: string;
		priority: TaskPriority;
		column: TaskColumn;
		projectId: Id<"projects">;
	}) => Promise<Id<"tasks">>;
	removeProjectMutation: (args: { id: Id<"projects"> }) => Promise<null>;
	setCurrentProjectId: (id: string) => void;
}

function ActionsHarness({
	updateColumnMutation,
	createTaskMutation,
	removeProjectMutation,
	setCurrentProjectId,
}: HarnessProps) {
	const actions = useBoardActions({
		tasks: SAMPLE_TASKS,
		currentProjectId: "p1",
		setCurrentProjectId,
		createProjectMutation: vi.fn(),
		createTaskMutation,
		updateTaskMutation: vi.fn(),
		updateColumnMutation,
		completeTaskMutation: vi.fn(),
		undoCompleteTaskMutation: vi.fn(),
		removeTaskMutation: vi.fn(),
		removeProjectMutation,
	});

	return (
		<div>
			<button
				type="button"
				onClick={() => void actions.moveTask("t1", "forward")}
			>
				move-forward
			</button>
			<button type="button" onClick={() => void actions.focusTask("t1")}>
				focus-t1
			</button>
			<button
				type="button"
				onClick={() =>
					void actions.createTask(
						"Nueva nota",
						"Desc",
						"high",
						"p1",
						"en-proceso",
					)
				}
			>
				create-task
			</button>
			<button
				type="button"
				onClick={() => actions.deleteProject("p1", "Backend")}
			>
				delete-project
			</button>
		</div>
	);
}

describe("useBoardActions", () => {
	const updateColumnMutation = vi.fn<HarnessProps["updateColumnMutation"]>();
	const createTaskMutation = vi.fn<HarnessProps["createTaskMutation"]>();
	const removeProjectMutation = vi.fn<HarnessProps["removeProjectMutation"]>();
	const setCurrentProjectId = vi.fn<HarnessProps["setCurrentProjectId"]>();

	beforeEach(() => {
		vi.clearAllMocks();
		window.localStorage.clear();
		updateColumnMutation.mockResolvedValue(null);
		createTaskMutation.mockResolvedValue("t_new" as Id<"tasks">);
		removeProjectMutation.mockResolvedValue(null);
	});

	afterEach(() => {
		cleanup();
	});

	it("moves a task forward to the next column", async () => {
		render(
			<ActionsHarness
				updateColumnMutation={updateColumnMutation}
				createTaskMutation={createTaskMutation}
				removeProjectMutation={removeProjectMutation}
				setCurrentProjectId={setCurrentProjectId}
			/>,
		);

		fireEvent.click(screen.getByText("move-forward"));
		await waitFor(() => {
			expect(updateColumnMutation).toHaveBeenCalledWith({
				id: "t1",
				column: "en-proceso",
			});
		});
	});

	it("stores active task, advances pendiente task to en-proceso, and navigates to /focus", async () => {
		render(
			<ActionsHarness
				updateColumnMutation={updateColumnMutation}
				createTaskMutation={createTaskMutation}
				removeProjectMutation={removeProjectMutation}
				setCurrentProjectId={setCurrentProjectId}
			/>,
		);

		fireEvent.click(screen.getByText("focus-t1"));
		await waitFor(() => {
			expect(mockNavigate).toHaveBeenCalledWith({
				to: "/focus",
				search: { task: "t1" },
			});
		});
		expect(window.localStorage.getItem(STORAGE_KEYS.ACTIVE_TASK_ID)).toBe("t1");
		expect(updateColumnMutation).toHaveBeenCalledWith({
			id: "t1",
			column: "en-proceso",
		});
	});

	it("creates a task and emits a success notification with the column label", async () => {
		render(
			<ActionsHarness
				updateColumnMutation={updateColumnMutation}
				createTaskMutation={createTaskMutation}
				removeProjectMutation={removeProjectMutation}
				setCurrentProjectId={setCurrentProjectId}
			/>,
		);

		fireEvent.click(screen.getByText("create-task"));
		await waitFor(() => {
			expect(createTaskMutation).toHaveBeenCalledWith({
				title: "Nueva nota",
				description: "Desc",
				priority: "high",
				column: "en-proceso",
				projectId: "p1",
			});
		});
		await waitFor(() => {
			expect(mockSileo.success).toHaveBeenCalledWith(
				expect.objectContaining({
					title: "¡Nota Creada!",
					description: expect.stringContaining("En Proceso"),
				}),
			);
		});
	});

	it("asks confirmation before deleting a project and resets selection to all", async () => {
		render(
			<ActionsHarness
				updateColumnMutation={updateColumnMutation}
				createTaskMutation={createTaskMutation}
				removeProjectMutation={removeProjectMutation}
				setCurrentProjectId={setCurrentProjectId}
			/>,
		);

		fireEvent.click(screen.getByText("delete-project"));
		await waitFor(() => {
			expect(mockSileo.error).toHaveBeenCalledTimes(1);
		});
		expect(removeProjectMutation).not.toHaveBeenCalled();

		const toastArgs = (mockSileo.error.mock.calls[0] as unknown[])[0] as {
			button: { onClick: () => void };
		};
		toastArgs.button.onClick();

		await waitFor(() => {
			expect(removeProjectMutation).toHaveBeenCalledWith({ id: "p1" });
			expect(setCurrentProjectId).toHaveBeenCalledWith("all");
		});
	});
});
