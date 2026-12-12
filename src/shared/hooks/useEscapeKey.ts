import { useEffect, useRef } from "react";

export function useEscapeKey(enabled: boolean, onEscape: () => void): void {
	const callbackRef = useRef(onEscape);
	callbackRef.current = onEscape;

	useEffect(() => {
		if (!enabled) return;

		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === "Escape") {
				callbackRef.current();
			}
		};

		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
		};
	}, [enabled]);
}
