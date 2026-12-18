import { type RefObject, useEffect, useRef } from "react";

export function useClickOutside(
	ref: RefObject<HTMLElement | null>,
	enabled: boolean,
	onOutsideClick: () => void,
): void {
	const callbackRef = useRef(onOutsideClick);
	callbackRef.current = onOutsideClick;

	useEffect(() => {
		if (!enabled) return;

		const handlePointerDown = (event: MouseEvent) => {
			if (ref.current && !ref.current.contains(event.target as Node)) {
				callbackRef.current();
			}
		};

		document.addEventListener("mousedown", handlePointerDown);
		return () => {
			document.removeEventListener("mousedown", handlePointerDown);
		};
	}, [ref, enabled]);
}
