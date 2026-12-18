import { useEffect, useRef } from "react";
import { NOTE_TONE_STYLES, type NoteToneKey } from "../../domain/priority";

export interface NoteFormProps {
	idPrefix: string;
	tone: NoteToneKey;
	badgeLabel: string;
	showPriorityGuideAttr?: boolean;
	titleLabel?: string;
	titlePlaceholder: string;
	descriptionLabel?: string;
	descriptionPlaceholder: string;
	submitLabel: string;
	title: string;
	description: string;
	onTitleChange: (value: string) => void;
	onDescriptionChange: (value: string) => void;
	onCancel: () => void;
	onSubmit: (e: React.FormEvent) => void;
	autoFocus?: boolean;
	submitDisabled?: boolean;
}

export default function NoteForm({
	idPrefix,
	tone,
	badgeLabel,
	showPriorityGuideAttr = false,
	titleLabel = "Título",
	titlePlaceholder,
	descriptionLabel = "Descripción",
	descriptionPlaceholder,
	submitLabel,
	title,
	description,
	onTitleChange,
	onDescriptionChange,
	onCancel,
	onSubmit,
	autoFocus = false,
	submitDisabled = false,
}: NoteFormProps) {
	const titleInputRef = useRef<HTMLInputElement>(null);
	const styles = NOTE_TONE_STYLES[tone];

	useEffect(() => {
		if (!autoFocus) return;
		const timer = window.setTimeout(() => {
			titleInputRef.current?.focus();
		}, 30);
		return () => window.clearTimeout(timer);
	}, [autoFocus]);

	const titleId = `${idPrefix}-title`;
	const descId = `${idPrefix}-desc`;

	return (
		<form onSubmit={onSubmit} className="flex flex-col">
			<div className="mb-3 flex items-center gap-2.5 pr-8 pt-1">
				<label htmlFor={titleId} className="sr-only">
					{titleLabel}
				</label>
				<input
					ref={titleInputRef}
					id={titleId}
					type="text"
					required
					placeholder={titlePlaceholder}
					value={title}
					onChange={(e) => onTitleChange(e.target.value)}
					className={`min-w-0 flex-1 border-0 border-b bg-transparent pb-2 font-serif text-xl font-black leading-snug focus:outline-none transition-colors duration-200 ${styles.titleInput}`}
				/>
				<span
					data-priority-guide-pill={showPriorityGuideAttr ? "" : undefined}
					className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider transition-colors duration-200 ${styles.pill}`}
				>
					{badgeLabel}
				</span>
			</div>

			<label htmlFor={descId} className="sr-only">
				{descriptionLabel}
			</label>
			<textarea
				id={descId}
				rows={5}
				placeholder={descriptionPlaceholder}
				value={description}
				onChange={(e) => onDescriptionChange(e.target.value)}
				className="w-full resize-none bg-transparent text-sm leading-relaxed font-medium text-slate-700 placeholder:text-slate-400/90 focus:outline-none dark:text-slate-200/90 dark:placeholder:text-slate-400/60"
			/>

			<div
				className={`mt-5 flex items-center justify-end gap-2.5 border-t pt-4 pb-1 transition-colors duration-200 ${styles.divider}`}
			>
				<button
					type="button"
					onClick={onCancel}
					className={`rounded-full px-4 py-1.5 text-xs font-extrabold transition duration-200 hover:-translate-y-0.5 active:scale-95 cursor-pointer ${styles.cancelButton} ${styles.focusRing}`}
				>
					Cancelar
				</button>
				<button
					type="submit"
					disabled={submitDisabled || !title.trim()}
					className={`rounded-full px-5 py-1.5 text-xs font-black shadow-sm transition duration-200 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none cursor-pointer ${styles.ctaButton} ${styles.focusRing}`}
				>
					{submitLabel}
				</button>
			</div>
		</form>
	);
}
