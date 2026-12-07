import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Task } from "../../types/kanban";
import TaskCard from "./TaskCard";

describe("TaskCard", () => {
	afterEach(() => {
		cleanup();
	});

	const baseProps = {
		currentProjectId: "all",
		colId: "pendiente",
		onDragStart: vi.fn(),
		onFocusClick: vi.fn(),
		onMoveTask: vi.fn(),
		onEditTask: vi.fn(),
		onDeleteTask: vi.fn(),
		onCompleteTask: vi.fn(),
	};

	it("renders DAILY badge for daily habit tasks", () => {
		const dailyTask: Task = {
			id: "task_1",
			title: "Standup personal",
			description: "Revisar avances del día",
			priority: "medium",
			column: "pendiente",
			projectId: "proj_1",
			isRitual: true,
			createdAt: "2026-11-23T08:00:00.000Z",
		};

		render(<TaskCard {...baseProps} task={dailyTask} />);

		expect(screen.getByText("DAILY")).toBeTruthy();
		expect(screen.getByText("Hábito Diario")).toBeTruthy();
		expect(screen.queryByText("RITUAL")).toBeNull();
		expect(screen.queryByTitle("Completar Tarea")).toBeNull();
	});

	it("communicates regular task priority through color tones without rendering a priority pill on the board", () => {
		const urgentTask: Task = {
			id: "task_2",
			title: "Desplegar PR",
			description: "Revisar build de producción",
			priority: "high",
			column: "en-proceso",
			projectId: "proj_1",
			createdAt: "2026-11-23T08:00:00.000Z",
		};

		const { container } = render(<TaskCard {...baseProps} task={urgentTask} />);

		const card = container.querySelector("[data-task-card]");
		expect(card?.getAttribute("data-note-tone")).toBe("high");
		expect(card?.className).toContain("bg-red-50/95");
		expect(screen.queryByText("URGENTE")).toBeNull();
		expect(screen.queryByText(/Prioridad/i)).toBeNull();
		expect(screen.queryByText("DAILY")).toBeNull();

		cleanup();

		const lowTask: Task = { ...urgentTask, id: "task_low", priority: "low" };
		const lowRender = render(<TaskCard {...baseProps} task={lowTask} />);
		const lowCard = lowRender.container.querySelector("[data-task-card]");
		expect(lowCard?.getAttribute("data-note-tone")).toBe("low");
		expect(lowCard?.className).toContain("bg-emerald-50/95");
	});

	it("renders and triggers the complete check button only in finalizado column", () => {
		const onCompleteTask = vi.fn();
		const finishedTask: Task = {
			id: "task_3",
			title: "Cerrar sprint",
			description: "Validar entregas",
			priority: "medium",
			column: "finalizado",
			projectId: "proj_1",
			createdAt: "2026-11-23T08:00:00.000Z",
		};

		render(
			<TaskCard
				{...baseProps}
				colId="finalizado"
				task={finishedTask}
				onCompleteTask={onCompleteTask}
			/>,
		);

		const completeBtn = screen.getByTitle("Completar Tarea");
		expect(completeBtn).toBeTruthy();
		fireEvent.click(completeBtn);
		expect(onCompleteTask).toHaveBeenCalledTimes(1);
	});

	it("toggles mobile focus on tap and starts calm drag once selected", () => {
		Object.defineProperty(window, "innerWidth", {
			writable: true,
			configurable: true,
			value: 390,
		});
		const onMobileToggleSelect = vi.fn();
		const onMobileDragStart = vi.fn();
		const task: Task = {
			id: "task_touch",
			title: "Nota táctil",
			description: "Tocar para enfocar y arrastrar",
			priority: "medium",
			column: "pendiente",
			projectId: "proj_1",
			createdAt: "2026-12-01T08:00:00.000Z",
		};

		const { container, rerender } = render(
			<TaskCard
				{...baseProps}
				task={task}
				isMobileSelected={false}
				onMobileToggleSelect={onMobileToggleSelect}
				onMobileDragStart={onMobileDragStart}
			/>,
		);
		const card = container.querySelector("[data-task-card]");
		expect(card).toBeTruthy();
		if (!card) return;

		// Tapping unselected card selects/focuses it
		fireEvent.click(card);
		expect(onMobileToggleSelect).toHaveBeenCalledWith(task);

		// Once selected, dragging starts immediately without holding a timer
		rerender(
			<TaskCard
				{...baseProps}
				task={task}
				isMobileSelected={true}
				onMobileToggleSelect={onMobileToggleSelect}
				onMobileDragStart={onMobileDragStart}
			/>,
		);
		fireEvent.pointerDown(card, {
			pointerType: "touch",
			clientX: 120,
			clientY: 200,
		});
		fireEvent.pointerMove(card, {
			pointerType: "touch",
			clientX: 120,
			clientY: 240,
		});
		expect(onMobileDragStart).toHaveBeenCalledWith(task, 120, 240);
	});
});
