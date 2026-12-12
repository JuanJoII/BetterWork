import { useCallback, useRef, useState } from "react";
import {
	readStorageKey,
	removeStorageKey,
	type StorageKey,
	writeStorageKey,
} from "../lib/storageKeys";

export interface LocalStorageStateOptions<T> {
	deserialize?: (raw: string) => T;
	serialize?: (value: T) => string | null;
}

export function useLocalStorageState<T>(
	key: StorageKey,
	initialValue: T,
	options?: LocalStorageStateOptions<T>,
): [T, (next: T | ((prev: T) => T)) => void] {
	const deserializeRef = useRef(options?.deserialize);
	const serializeRef = useRef(options?.serialize);
	deserializeRef.current = options?.deserialize;
	serializeRef.current = options?.serialize;

	const [value, setValueState] = useState<T>(() => {
		const raw = readStorageKey(key);
		if (raw === null) return initialValue;
		if (deserializeRef.current) {
			return deserializeRef.current(raw);
		}
		return raw as unknown as T;
	});

	const setValue = useCallback(
		(next: T | ((prev: T) => T)) => {
			setValueState((prev) => {
				const resolved =
					typeof next === "function" ? (next as (p: T) => T)(prev) : next;
				const serialized = serializeRef.current
					? serializeRef.current(resolved)
					: String(resolved);
				if (serialized === null) {
					removeStorageKey(key);
				} else {
					writeStorageKey(key, serialized);
				}
				return resolved;
			});
		},
		[key],
	);

	return [value, setValue];
}
