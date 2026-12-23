import { afterEach, describe, expect, it, vi } from "vitest";
import { playCompletionChime } from "./audio";

describe("playCompletionChime", () => {
	const originalAudioContext = window.AudioContext;

	afterEach(() => {
		window.AudioContext = originalAudioContext;
	});

	it("disconnects audio nodes and closes the AudioContext once the chime finishes", () => {
		const osc1 = {
			type: "",
			frequency: { setValueAtTime: vi.fn() },
			connect: vi.fn(),
			disconnect: vi.fn(),
			start: vi.fn(),
			stop: vi.fn(),
			onended: null as (() => void) | null,
		};
		const osc2 = {
			type: "",
			frequency: { setValueAtTime: vi.fn() },
			connect: vi.fn(),
			disconnect: vi.fn(),
			start: vi.fn(),
			stop: vi.fn(),
		};
		const gainNode = {
			gain: {
				setValueAtTime: vi.fn(),
				linearRampToValueAtTime: vi.fn(),
				exponentialRampToValueAtTime: vi.fn(),
			},
			connect: vi.fn(),
			disconnect: vi.fn(),
		};

		let oscIndex = 0;
		const closeMock = vi.fn().mockResolvedValue(undefined);
		const mockContext = {
			currentTime: 10,
			state: "running",
			destination: {},
			createOscillator: vi.fn(() => (oscIndex++ === 0 ? osc1 : osc2)),
			createGain: vi.fn(() => gainNode),
			close: closeMock,
		};

		window.AudioContext = vi.fn(function mockAudioContext() {
			return mockContext;
		}) as unknown as typeof AudioContext;

		playCompletionChime();

		expect(osc1.start).toHaveBeenCalledTimes(1);
		expect(osc2.start).toHaveBeenCalledTimes(1);
		expect(osc1.stop).toHaveBeenCalledWith(12);
		expect(osc2.stop).toHaveBeenCalledWith(12);
		expect(closeMock).not.toHaveBeenCalled();

		// Simulate playback completion
		osc1.onended?.();

		expect(osc1.disconnect).toHaveBeenCalledTimes(1);
		expect(osc2.disconnect).toHaveBeenCalledTimes(1);
		expect(gainNode.disconnect).toHaveBeenCalledTimes(1);
		expect(closeMock).toHaveBeenCalledTimes(1);
	});
});
