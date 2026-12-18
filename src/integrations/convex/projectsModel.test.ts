import { describe, expect, it } from "vitest";
import { mapConvexProject } from "#/domain/project";
import type { Doc, Id } from "../../../convex/_generated/dataModel";
import {
	findDefaultProjectInList,
	isDefaultProjectDoc,
} from "../../../convex/model/projects";

describe("convex/model/projects", () => {
	it("identifies default projects by explicit isDefault flag or legacy General name", () => {
		expect(isDefaultProjectDoc({ name: "Mi Espacio", isDefault: true })).toBe(
			true,
		);
		expect(isDefaultProjectDoc({ name: "General", isDefault: undefined })).toBe(
			true,
		);
		expect(
			isDefaultProjectDoc({ name: "  tablero general ", isDefault: undefined }),
		).toBe(true);
		expect(isDefaultProjectDoc({ name: "Backend", isDefault: undefined })).toBe(
			false,
		);
	});

	it("prioritizes explicit isDefault over legacy name and first project", () => {
		const projects = [
			{ id: "1", name: "Backend", isDefault: undefined },
			{ id: "2", name: "General", isDefault: undefined },
			{ id: "3", name: "Principal", isDefault: true },
		];

		expect(findDefaultProjectInList(projects)?.id).toBe("3");
	});

	it("falls back to legacy General and then first project when isDefault is absent", () => {
		expect(
			findDefaultProjectInList([
				{ id: "1", name: "Backend", isDefault: undefined },
				{ id: "2", name: "General", isDefault: undefined },
			])?.id,
		).toBe("2");

		expect(
			findDefaultProjectInList([
				{ id: "1", name: "Backend", isDefault: undefined },
			])?.id,
		).toBe("1");

		expect(findDefaultProjectInList([])).toBeNull();
	});

	it("maps isDefault from Convex project documents to frontend domain Project", () => {
		const doc: Doc<"projects"> = {
			_id: "proj_1" as Id<"projects">,
			_creationTime: 1000,
			userId: "user_1" as Id<"users">,
			name: "General",
			isDefault: true,
			createdAt: "2026-12-01T00:00:00.000Z",
		};

		expect(mapConvexProject(doc)).toEqual({
			id: "proj_1",
			name: "General",
			icon: undefined,
			isDefault: true,
			createdAt: "2026-12-01T00:00:00.000Z",
		});
	});
});
