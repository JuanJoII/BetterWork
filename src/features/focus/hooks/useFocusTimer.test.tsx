import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatClock, formatFocusedTotal } from "../formatFocusTime";
import { useFocusTimer } from "./useFocusTimer";

function TimerHarness({
	onSessionComplete,
}: {
	onSessionComplete: (secs: number) => void;
}) {
	const timer = useFocusTimer({
		defaultDurationMinutes: 1,
		onSessionComplete,
	});

	return (
		<div>
			<span data-testid="mode">{timer.clockMode}</span>
			<span data-testid="remaining">{timer.secondsRemaining}</span>
			<span data-testid="elapsed">{timer.elapsedSeconds}</span>
			<span data-testid="sessions">{timer.completedSessions}</span>
			<span data-testid="total">{timer.totalFocusedSeconds}</span>
			<span data-testid="duration">{timer.timerDuration}</span>
			<button type="button" onClick={timer.toggleRunning}>
				toggle
			</button>
			<button
				type="button"
				onClick={() => timer.changeClockMode("stopwatch")}
			>
				stopwatch
			</button>
			<button type="button" onClick={() => timer.changeDuration(999)}>
				clamp-max
			</button>
			<button type="button" onClick={timer.finishSession}>
				finish
			</button>
		</div>
	);
}

describe("formatFocusTime", () => {
	it("formats clock strings for mm:ss and hh:mm:ss", () => {
		expect(formatClock(0)).toBe("00:00");
		expect(formatClock(125)).toBe("02:05");
		expect(formatClock(3661)).toBe("01:01:01");
	});

	it("formats total focused duration cleanly", () => {
		expect(formatFocusedTotal(0)).toBe("0 min");
		expect(formatFocusedTotal(45)).toBe("45 s");
		expect(formatFocusedTotal(120)).toBe("2 min");
		expect(formatFocusedTotal(125)).toBe("2 min 5 s");
		expect(formatFocusedTotal(3600)).toBe("1 h");
		expect(formatFocusedTotal(3900)).toBe("1 h 5 min");
	});
});

describe("useFocusTimer", () => {
	beforeEach(() => {
		window.localStorage.clear();
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
		cleanup();
	});

	it("counts down and auto-completes at zero", () => {
		const onComplete = vi.fn();
		render(<TimerHarness onSessionComplete={onComplete} />);

		fireEvent.click(screen.getByText("toggle"));
		act(() => {
			vi.advanceTimersByTime(60_000);
		});

		expect(onComplete).toHaveBeenCalledWith(60);
		expect(screen.getByTestId("sessions").textContent).toBe("1");
		expect(screen.getByTestId("total").textContent).toBe("60");
		expect(screen.getByTestId("remaining").textContent).toBe("60");
	});

	it("clamps custom duration and tracks stopwatch elapsed time", () => {
		const onComplete = vi.fn();
		render(<TimerHarness onSessionComplete={onComplete} />);

		fireEvent.click(screen.getByText("clamp-max"));
		expect(screen.getByTestId("duration").textContent).toBe("180");

		fireEvent.click(screen.getByText("stopwatch"));
		expect(screen.getByTestId("mode").textContent).toBe("stopwatch");

		fireEvent.click(screen.getByText("toggle"));
		act(() => {
			vi.advanceTimersByTime(5000);
		});
		expect(screen.getByTestId("elapsed").textContent).toBe("5");

		fireEvent.click(screen.getByText("finish"));
		expect(onComplete).toHaveBeenCalledWith(5);
		expect(screen.getByTestId("elapsed").textContent).toBe("0");
		expect(screen.getByTestId("total").textContent).toBe("5");
	});
});
