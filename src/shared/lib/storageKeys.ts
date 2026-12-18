export const STORAGE_KEYS = {
	SIDEBAR_COLLAPSED: "betterwork_sidebar_collapsed",
	ACTIVE_TASK_ID: "betterwork_active_task_id",
	FOCUS_MODE: "betterwork_focus_mode",
	THEME: "theme",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];

const LEGACY_KEY_MAP: Partial<Record<StorageKey, string>> = {
	[STORAGE_KEYS.SIDEBAR_COLLAPSED]: "kairos_sidebar_collapsed",
	[STORAGE_KEYS.ACTIVE_TASK_ID]: "kairos_active_task_id",
	[STORAGE_KEYS.FOCUS_MODE]: "kairos_focus_mode",
};

export function readStorageKey(key: StorageKey): string | null {
	if (typeof window === "undefined") return null;
	try {
		const current = window.localStorage.getItem(key);
		if (current !== null) return current;

		const legacyKey = LEGACY_KEY_MAP[key];
		if (!legacyKey) return null;

		const legacyValue = window.localStorage.getItem(legacyKey);
		if (legacyValue !== null) {
			window.localStorage.setItem(key, legacyValue);
			window.localStorage.removeItem(legacyKey);
			return legacyValue;
		}
		return null;
	} catch {
		return null;
	}
}

export function writeStorageKey(key: StorageKey, value: string): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(key, value);
		const legacyKey = LEGACY_KEY_MAP[key];
		if (legacyKey) {
			window.localStorage.removeItem(legacyKey);
		}
	} catch {
		// ignore storage access issues
	}
}

export function removeStorageKey(key: StorageKey): void {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.removeItem(key);
		const legacyKey = LEGACY_KEY_MAP[key];
		if (legacyKey) {
			window.localStorage.removeItem(legacyKey);
		}
	} catch {
		// ignore storage access issues
	}
}
