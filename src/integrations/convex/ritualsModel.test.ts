import { describe, expect, it } from "vitest";
import type { Id } from "../../../convex/_generated/dataModel";
import { normalizeTitle, taskMatchesRitual } from "../../../convex/model/rituals";

describe("convex/model/rituals", () => {
	it("normalizes titles by trimming whitespace and lowercasing", () => {
		expect(normalizeTitle("  Revisar Correos  ")).toBe("revisar correos");
	});

	it("matches tasks linked directly by ritualId even when title differs", () => {
		const ritualId = "ritual_1" as Id<"rituals">;
		expect(
			taskMatchesRitual(
				{ ritualId, isRitual: true, title: "Título editado" },
				{ _id: ritualId, title: "Revisar correos" },
			),
		).toBe(true);
	});

	it("matches legacy ritual tasks without ritualId by normalized title", () => {
		const ritualId = "ritual_1" as Id<"rituals">;
		expect(
			taskMatchesRitual(
				{ ritualId: undefined, isRitual: true, title: "  REVISAR CORREOS " },
				{ _id: ritualId, title: "Revisar correos" },
			),
		).toBe(true);
	});

	it("does not match regular tasks or tasks linked to another ritual", () => {
		const ritualA = "ritual_a" as Id<"rituals">;
		const ritualB = "ritual_b" as Id<"rituals">;

		expect(
			taskMatchesRitual(
				{ ritualId: undefined, isRitual: false, title: "Revisar correos" },
				{ _id: ritualA, title: "Revisar correos" },
			),
		).toBe(false);

		expect(
			taskMatchesRitual(
				{ ritualId: ritualB, isRitual: true, title: "Revisar correos" },
				{ _id: ritualA, title: "Revisar correos" },
			),
		).toBe(false);
	});
});
