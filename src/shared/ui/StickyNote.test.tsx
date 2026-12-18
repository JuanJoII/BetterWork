import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import StickyNote from "./StickyNote";

describe("StickyNote", () => {
	afterEach(() => {
		cleanup();
	});

	it("applies tone styles, data-note-tone attribute, and renders the decorative tape", () => {
		const { container } = render(
			<StickyNote tone="high" hoverable tapeSize="lg" data-testid="note">
				<p>Contenido urgente</p>
			</StickyNote>,
		);

		const note = container.querySelector('[data-testid="note"]');
		expect(note?.getAttribute("data-note-tone")).toBe("high");
		expect(note?.className).toContain("bg-red-50/95");
		expect(note?.className).toContain("hover:border-red-400");

		const tape = container.querySelector("[data-sticky-tape]");
		expect(tape?.getAttribute("aria-hidden")).toBe("true");
		expect(tape?.className).toContain("bg-red-300/50");
	});

	it("omits hover classes when hoverable is false and supports compact tape sizes", () => {
		const { container } = render(
			<StickyNote tone="daily" tapeSize="sm" data-testid="daily-note">
				<span>Daily</span>
			</StickyNote>,
		);

		const note = container.querySelector('[data-testid="daily-note"]');
		expect(note?.getAttribute("data-note-tone")).toBe("daily");
		expect(note?.className).not.toContain("hover:border-purple-400");

		const tape = container.querySelector("[data-sticky-tape]");
		expect(tape?.className).toContain("w-12");
	});
});
