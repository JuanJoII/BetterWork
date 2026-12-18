import { cleanup, render, waitFor } from "@testing-library/react";
import { type FunctionReference, getFunctionName } from "convex/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getTodayDateKey } from "#/shared/lib/date";
import { useKanbanData } from "./useKanbanData";

const { mockUseQuery, mockUseMutation } = vi.hoisted(() => ({
	mockUseQuery: vi.fn(),
	mockUseMutation: vi.fn(),
}));

vi.mock("convex/react", () => ({
	useConvexAuth: () => ({ isLoading: false, isAuthenticated: true }),
	useQuery: (...args: unknown[]) => mockUseQuery(...args),
	useMutation: (...args: unknown[]) => mockUseMutation(...args),
}));

function TestHarness() {
	useKanbanData();
	return null;
}

describe("useKanbanData server-backed daily sync", () => {
	const ensureDefaultProject = vi.fn();
	const createProject = vi.fn();
	const createTask = vi.fn();
	const updateTask = vi.fn();
	const updateColumn = vi.fn();
	const completeTask = vi.fn();
	const undoCompleteTask = vi.fn();
	const removeTask = vi.fn();
	const removeProject = vi.fn();
	const syncDailys = vi.fn();

	beforeEach(() => {
		vi.clearAllMocks();
		ensureDefaultProject.mockResolvedValue("proj_default");
		syncDailys.mockResolvedValue({ created: 0, reset: 0 });

		const mutationsByName: Record<string, ReturnType<typeof vi.fn>> = {
			"projects:ensureDefault": ensureDefaultProject,
			"projects:create": createProject,
			"projects:remove": removeProject,
			"tasks:create": createTask,
			"tasks:update": updateTask,
			"tasks:updateColumn": updateColumn,
			"tasks:complete": completeTask,
			"tasks:undoComplete": undoCompleteTask,
			"tasks:remove": removeTask,
			"rituals:syncForDate": syncDailys,
		};

		mockUseMutation.mockImplementation((fnRef: FunctionReference<"mutation">) => {
			return mutationsByName[getFunctionName(fnRef)] ?? vi.fn();
		});
	});

	afterEach(() => {
		cleanup();
	});

	function mockQueries({
		projects,
		tasks,
		rituals,
	}: {
		projects: unknown[];
		tasks: unknown[];
		rituals: unknown[];
	}) {
		const queryResults: Record<string, unknown[]> = {
			"projects:list": projects,
			"tasks:list": tasks,
			"rituals:list": rituals,
		};
		mockUseQuery.mockImplementation((fnRef: FunctionReference<"query">) => {
			return queryResults[getFunctionName(fnRef)];
		});
	}

	it("ensures a default project on the server when the user has zero projects", async () => {
		mockQueries({ projects: [], tasks: [], rituals: [] });

		render(<TestHarness />);

		await waitFor(() => {
			expect(ensureDefaultProject).toHaveBeenCalledTimes(1);
			expect(ensureDefaultProject).toHaveBeenCalledWith({});
		});
		expect(createProject).not.toHaveBeenCalled();
	});

	it("does NOT trigger syncForDate when a daily was already completed today on the server", async () => {
		const today = getTodayDateKey();

		mockQueries({
			projects: [
				{
					_id: "proj_1",
					name: "General",
					isDefault: true,
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
			tasks: [], // Task was moved to completedTasks by tasks.complete
			rituals: [
				{
					_id: "daily_1",
					title: "Revisar correos",
					description: "Inbox zero",
					lastCompletedDate: today,
					lastSyncedDate: today,
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
		});

		const { unmount } = render(<TestHarness />);
		await waitFor(() => {
			expect(syncDailys).not.toHaveBeenCalled();
		});

		// Simulate refresh / route change
		unmount();
		render(<TestHarness />);
		await waitFor(() => {
			expect(syncDailys).not.toHaveBeenCalled();
		});
	});

	it("triggers syncForDate automatically when a new day starts", async () => {
		const today = getTodayDateKey();

		mockQueries({
			projects: [
				{
					_id: "proj_1",
					name: "General",
					isDefault: true,
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
			tasks: [],
			rituals: [
				{
					_id: "daily_1",
					title: "Revisar correos",
					description: "Inbox zero",
					lastCompletedDate: "2020-01-01",
					lastSyncedDate: "2020-01-01",
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
		});

		render(<TestHarness />);

		await waitFor(() => {
			expect(syncDailys).toHaveBeenCalledWith({ localDate: today });
		});
	});

	it("triggers syncForDate when a daily left in finalizado needs next-day reset", async () => {
		const today = getTodayDateKey();

		mockQueries({
			projects: [
				{
					_id: "proj_1",
					name: "General",
					isDefault: true,
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
			tasks: [
				{
					_id: "task_1",
					title: "Revisar correos",
					description: "Inbox zero",
					priority: "medium",
					column: "finalizado",
					projectId: "proj_1",
					isRitual: true,
					ritualId: "daily_1",
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
			rituals: [
				{
					_id: "daily_1",
					title: "Revisar correos",
					description: "Inbox zero",
					lastSyncedDate: "2020-01-01",
					createdAt: "2026-11-20T00:00:00Z",
				},
			],
		});

		render(<TestHarness />);

		await waitFor(() => {
			expect(syncDailys).toHaveBeenCalledWith({ localDate: today });
		});
	});
});
