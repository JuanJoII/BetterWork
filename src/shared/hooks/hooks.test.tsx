import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { STORAGE_KEYS } from "../lib/storageKeys";
import {
	useClickOutside,
	useEscapeKey,
	useLocalStorageState,
	useMediaQuery,
} from "./index";

function StorageDemo() {
	const [taskId, setTaskId] = useLocalStorageState(
		STORAGE_KEYS.ACTIVE_TASK_ID,
		"",
		{ serialize: (v) => (v ? v : null) },
	);
	return (
		<div>
			<span data-testid="val">{taskId || "empty"}</span>
			<button type="button" onClick={() => setTaskId("t1")}>
				set
			</button>
			<button type="button" onClick={() => setTaskId("")}>
				clear
			</button>
		</div>
	);
}

function EscapeDemo({
	enabled,
	onEscape,
}: {
	enabled: boolean;
	onEscape: () => void;
}) {
	useEscapeKey(enabled, onEscape);
	return null;
}

function OutsideDemo({ onOutside }: { onOutside: () => void }) {
	const ref = useRef<HTMLDivElement>(null);
	useClickOutside(ref, true, onOutside);
	return (
		<div>
			<div ref={ref}>inside</div>
			<div>outside</div>
		</div>
	);
}

function MediaDemo() {
	const isMobile = useMediaQuery("(max-width: 767px)");
	return <span data-testid="media">{String(isMobile)}</span>;
}

describe("shared hooks", () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	afterEach(() => {
		cleanup();
	});

	it("persists and removes values via useLocalStorageState", () => {
		render(<StorageDemo />);
		expect(screen.getByTestId("val").textContent).toBe("empty");

		fireEvent.click(screen.getByText("set"));
		expect(screen.getByTestId("val").textContent).toBe("t1");
		expect(window.localStorage.getItem(STORAGE_KEYS.ACTIVE_TASK_ID)).toBe("t1");

		fireEvent.click(screen.getByText("clear"));
		expect(screen.getByTestId("val").textContent).toBe("empty");
		expect(window.localStorage.getItem(STORAGE_KEYS.ACTIVE_TASK_ID)).toBeNull();
	});

	it("invokes useEscapeKey only when enabled", () => {
		const onEscape = vi.fn();

		const { rerender } = render(
			<EscapeDemo enabled={false} onEscape={onEscape} />,
		);
		fireEvent.keyDown(document, { key: "Escape" });
		expect(onEscape).not.toHaveBeenCalled();

		rerender(<EscapeDemo enabled={true} onEscape={onEscape} />);
		fireEvent.keyDown(document, { key: "Enter" });
		expect(onEscape).not.toHaveBeenCalled();

		fireEvent.keyDown(document, { key: "Escape" });
		expect(onEscape).toHaveBeenCalledTimes(1);
	});

	it("invokes useClickOutside only when clicking outside the target ref", () => {
		const onOutside = vi.fn();

		render(<OutsideDemo onOutside={onOutside} />);
		fireEvent.mouseDown(screen.getByText("inside"));
		expect(onOutside).not.toHaveBeenCalled();

		fireEvent.mouseDown(screen.getByText("outside"));
		expect(onOutside).toHaveBeenCalledTimes(1);
	});

	it("tracks matchMedia changes via useMediaQuery", () => {
		const listeners: Array<() => void> = [];
		const currentMatch = true;
		Object.defineProperty(window, "matchMedia", {
			writable: true,
			value: vi.fn().mockImplementation((query: string) => ({
				get matches() {
					return currentMatch;
				},
				media: query,
				addEventListener: (_: string, cb: () => void) => listeners.push(cb),
				removeEventListener: vi.fn(),
			})),
		});

		render(<MediaDemo />);
		expect(screen.getByTestId("media").textContent).toBe("true");
		expect(listeners.length).toBe(1);
	});
});
