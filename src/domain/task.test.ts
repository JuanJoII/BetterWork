import { describe, expect, it } from "vitest";
import { cyclePriority, getNoteToneKey } from "./priority";
import {
	isDefaultGeneralProject,
	type Project,
	resolveTargetProjectId,
} from "./project";
import {
	COLUMN_LABEL,
	COLUMN_ORDER,
	COLUMNS,
	getAdjacentColumn,
	getColumnConfig,
} from "./task";

describe("domain/task", () => {
	it("exposes ordered columns and labels consistently", () => {
		expect(COLUMN_ORDER).toEqual(["pendiente", "en-proceso", "finalizado"]);
		expect(COLUMNS.map((c) => c.title)).toEqual([
			"Pendiente",
			"En Proceso",
			"Finalizado",
		]);
		expect(COLUMN_LABEL["en-proceso"]).toBe("En Proceso");
		expect(getColumnConfig("finalizado").title).toBe("Finalizado");
	});

	it("computes adjacent columns within bounds", () => {
		expect(getAdjacentColumn("pendiente", "backward")).toBeNull();
		expect(getAdjacentColumn("pendiente", "forward")).toBe("en-proceso");
		expect(getAdjacentColumn("en-proceso", "forward")).toBe("finalizado");
		expect(getAdjacentColumn("en-proceso", "backward")).toBe("pendiente");
		expect(getAdjacentColumn("finalizado", "forward")).toBeNull();
	});
});

describe("domain/project", () => {
	const projects: Project[] = [
		{ id: "p1", name: "General", createdAt: "2026-11-01T00:00:00Z" },
		{ id: "p2", name: "Backend", createdAt: "2026-11-02T00:00:00Z" },
	];

	it("detects default project via isDefault flag or legacy General name", () => {
		expect(isDefaultGeneralProject({ name: "General" })).toBe(true);
		expect(isDefaultGeneralProject({ name: "Tablero General" })).toBe(true);
		expect(isDefaultGeneralProject({ name: "Custom", isDefault: true })).toBe(
			true,
		);
		expect(isDefaultGeneralProject({ name: "Backend" })).toBe(false);
	});

	it("resolves target project id safely without hardcoded fallback ids", () => {
		expect(resolveTargetProjectId(projects, "p2")).toBe("p2");
		expect(resolveTargetProjectId(projects, "all")).toBe("p1");
		expect(resolveTargetProjectId([], "all")).toBeNull();
	});
});

describe("domain/priority", () => {
	it("cycles priority and resolves daily note tone", () => {
		expect(cyclePriority("medium", "next")).toBe("high");
		expect(cyclePriority("high", "next")).toBe("low");
		expect(cyclePriority("low", "prev")).toBe("high");
		expect(getNoteToneKey({ priority: "high", isRitual: true })).toBe("daily");
		expect(getNoteToneKey({ priority: "low", isRitual: false })).toBe("low");
	});
});
