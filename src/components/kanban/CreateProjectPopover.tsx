import { X } from "lucide-react";
import { type RefObject, useEffect, useRef, useState } from "react";
import { useClickOutside, useEscapeKey } from "../../shared/hooks";
import ProjectIcon from "./ProjectIcon";
import ProjectIconPicker from "./ProjectIconPicker";

export type CreateProjectPopoverPlacement = "above" | "below" | "right";

const PLACEMENT_CLASSES: Record<CreateProjectPopoverPlacement, string> = {
	right: "left-full bottom-0 ml-3 w-72",
	below: "left-0 top-full mt-2.5 w-[min(18rem,calc(100vw-2.5rem))]",
	above: "left-0 bottom-full mb-2.5 w-[min(18rem,calc(100vw-2.5rem))]",
};

interface CreateProjectPopoverProps {
	isOpen: boolean;
	placement: CreateProjectPopoverPlacement;
	containerRef: RefObject<HTMLDivElement | null>;
	onClose: () => void;
	onCreateProject: (name: string, icon?: string) => Promise<void>;
}

function CreateProjectPopoverBody({
	placement,
	onClose,
	onCreateProject,
}: Omit<CreateProjectPopoverProps, "isOpen" | "containerRef">) {
	const [name, setName] = useState("");
	const [selectedIcon, setSelectedIcon] = useState("");
	const [isCreating, setIsCreating] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		const focusTimer = window.setTimeout(() => {
			inputRef.current?.focus();
		}, 20);
		return () => window.clearTimeout(focusTimer);
	}, []);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmed = name.trim();
		if (!trimmed || isCreating) return;

		setIsCreating(true);
		try {
			await onCreateProject(trimmed, selectedIcon || undefined);
			onClose();
		} finally {
			setIsCreating(false);
		}
	};

	return (
		<div
			role="dialog"
			aria-label="¿Qué vas a crear?"
			className={`absolute z-50 ${PLACEMENT_CLASSES[placement]} rounded-2xl border border-amber-400/45 bg-white/95 p-4 shadow-[0_18px_40px_rgba(15,23,42,0.14),0_0_24px_rgba(245,158,11,0.1)] dark:border-yellow-400/35 dark:bg-slate-950/95 dark:shadow-[0_18px_40px_rgba(0,0,0,0.6),0_0_24px_rgba(250,204,21,0.12)] backdrop-blur-md rise-in`}
		>
			<div className="mb-3 flex items-center justify-between gap-2">
				<h3 className="display-title m-0 text-sm font-black text-amber-700 dark:text-yellow-300">
					¿Qué vas a crear?
				</h3>
				<button
					type="button"
					onClick={onClose}
					aria-label="Cerrar creación de proyecto"
					className="rounded-lg p-1 text-[var(--sea-ink-soft)] transition hover:bg-slate-900/5 dark:hover:bg-white/5 hover:text-[var(--sea-ink)] cursor-pointer"
				>
					<X className="h-3.5 w-3.5" />
				</button>
			</div>

			<form onSubmit={handleSubmit} className="flex flex-col gap-3">
				<div className="flex items-center gap-2 rounded-xl border border-amber-500/35 bg-slate-50 px-3 py-2 focus-within:border-amber-500 focus-within:ring-2 focus-within:ring-amber-400/25 dark:border-yellow-500/25 dark:bg-slate-900/80 dark:focus-within:border-yellow-400 dark:focus-within:ring-yellow-400/20">
					{selectedIcon && (
						<ProjectIcon
							icon={selectedIcon}
							className="h-4 w-4 text-amber-600 dark:text-yellow-300"
							emojiClassName="text-base leading-none"
						/>
					)}
					<input
						ref={inputRef}
						type="text"
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="Nombre del proyecto..."
						aria-label="Nombre del proyecto"
						maxLength={48}
						className="w-full min-w-0 bg-transparent text-xs font-semibold text-slate-900 placeholder:text-slate-400 dark:text-yellow-100 dark:placeholder:text-slate-400 focus:outline-none"
					/>
				</div>

				<ProjectIconPicker
					selectedIcon={selectedIcon}
					onChange={setSelectedIcon}
				/>

				<div className="flex items-center justify-end gap-1.5 pt-0.5">
					<button
						type="button"
						onClick={onClose}
						className="rounded-full border border-[var(--line)] px-3 py-1 text-[11px] font-bold text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)] cursor-pointer"
					>
						Cancelar
					</button>
					<button
						type="submit"
						disabled={!name.trim() || isCreating}
						className="rounded-full bg-amber-400 px-4 py-1 text-[11px] font-black text-slate-950 transition hover:bg-amber-300 dark:bg-yellow-300 dark:hover:bg-yellow-200 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
					>
						{isCreating ? "Creando..." : "Crear"}
					</button>
				</div>
			</form>
		</div>
	);
}

export default function CreateProjectPopover({
	isOpen,
	placement,
	containerRef,
	onClose,
	onCreateProject,
}: CreateProjectPopoverProps) {
	useClickOutside(containerRef, isOpen, onClose);
	useEscapeKey(isOpen, onClose);

	if (!isOpen) return null;

	return (
		<CreateProjectPopoverBody
			placement={placement}
			onClose={onClose}
			onCreateProject={onCreateProject}
		/>
	);
}
