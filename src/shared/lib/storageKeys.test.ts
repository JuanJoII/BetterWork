import { beforeEach, describe, expect, it } from "vitest";
import {
	readStorageKey,
	removeStorageKey,
	STORAGE_KEYS,
	writeStorageKey,
} from "./storageKeys";

describe("storageKeys", () => {
	beforeEach(() => {
		window.localStorage.clear();
	});

	it("writes, reads, and removes BetterWork keys", () => {
		writeStorageKey(STORAGE_KEYS.FOCUS_MODE, "stopwatch");
		expect(window.localStorage.getItem("betterwork_focus_mode")).toBe(
			"stopwatch",
		);
		expect(readStorageKey(STORAGE_KEYS.FOCUS_MODE)).toBe("stopwatch");

		removeStorageKey(STORAGE_KEYS.FOCUS_MODE);
		expect(readStorageKey(STORAGE_KEYS.FOCUS_MODE)).toBeNull();
	});

	it("migrates legacy kairos_* keys transparently on first read", () => {
		window.localStorage.setItem("kairos_sidebar_collapsed", "true");

		expect(readStorageKey(STORAGE_KEYS.SIDEBAR_COLLAPSED)).toBe("true");
		expect(window.localStorage.getItem("betterwork_sidebar_collapsed")).toBe(
			"true",
		);
		expect(window.localStorage.getItem("kairos_sidebar_collapsed")).toBeNull();
	});

	it("prefers the BetterWork key when both new and legacy keys exist", () => {
		window.localStorage.setItem("kairos_active_task_id", "old_task");
		window.localStorage.setItem("betterwork_active_task_id", "new_task");

		expect(readStorageKey(STORAGE_KEYS.ACTIVE_TASK_ID)).toBe("new_task");
	});
});
