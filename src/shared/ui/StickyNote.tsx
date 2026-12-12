import type { HTMLAttributes, ReactNode } from "react";
import { NOTE_TONE_STYLES, type NoteToneKey } from "../../domain/priority";

export type StickyNoteTapeSize = "sm" | "md" | "lg";

const TAPE_SIZE_CLASSES: Record<StickyNoteTapeSize, string> = {
	sm: "-top-2.5 h-4 w-12",
	md: "-top-2.5 h-4.5 w-14",
	lg: "-top-3 h-5.5 w-14 z-10",
};

export interface StickyNoteProps extends HTMLAttributes<HTMLDivElement> {
	tone: NoteToneKey;
	hoverable?: boolean;
	tapeSize?: StickyNoteTapeSize;
	children: ReactNode;
}

export default function StickyNote({
	tone,
	hoverable = false,
	tapeSize = "lg",
	className = "",
	children,
	...rest
}: StickyNoteProps) {
	const styles = NOTE_TONE_STYLES[tone];

	return (
		<div
			data-note-tone={tone}
			className={`relative rounded-2xl border shadow-sm ${styles.card} ${
				hoverable ? styles.cardHover : ""
			} ${className}`}
			{...rest}
		>
			<div
				aria-hidden="true"
				data-sticky-tape
				className={`absolute left-1/2 -translate-x-1/2 border-x shadow-sm backdrop-blur-[2px] ${TAPE_SIZE_CLASSES[tapeSize]} ${styles.tape}`}
			/>
			{children}
		</div>
	);
}
