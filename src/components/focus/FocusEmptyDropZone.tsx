import { Target } from "lucide-react";

export default function FocusEmptyDropZone() {
	return (
		<div className="flex w-full max-w-md flex-col items-center justify-center rounded-3xl border border-dashed border-slate-900/15 bg-white/55 dark:border-white/20 dark:bg-white/[0.03] px-5 py-10 sm:px-8 sm:py-14 text-center backdrop-blur-md shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)] dark:shadow-[inset_0_1px_1px_rgba(255,255,255,0.12)]">
			<div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/40 bg-amber-400/18 text-amber-700 shadow-[0_0_20px_rgba(245,158,11,0.14)] dark:border-yellow-400/35 dark:bg-yellow-400/12 dark:text-yellow-300 dark:shadow-[0_0_24px_rgba(250,204,21,0.15)]">
				<Target className="h-7 w-7" />
			</div>
			<h2 className="display-title m-0 text-lg font-black text-[var(--sea-ink)]">
				Arrastra una tarea aquí
			</h2>
			<p className="mt-2 mb-0 text-xs leading-relaxed font-medium text-[var(--sea-ink-soft)]">
				<span className="lg:hidden">
					Selecciona cualquier nota de la lista de abajo para iniciar tu sesión
					de Focus.
				</span>
				<span className="hidden lg:inline">
					Toma cualquier nota del panel izquierdo y suéltala en este espacio (o
					haz clic sobre ella) para iniciar tu sesión de Focus.
				</span>
			</p>
			<button
				type="button"
				onClick={() => {
					document
						.getElementById("focus-task-panel")
						?.scrollIntoView({ behavior: "smooth" });
				}}
				className="lg:hidden mt-4 rounded-full border border-amber-500/50 bg-amber-400/18 px-4 py-2 text-xs font-black text-amber-900 dark:border-yellow-400/45 dark:bg-yellow-400/15 dark:text-yellow-200 transition active:scale-95 cursor-pointer"
			>
				Elegir tarea abajo ↓
			</button>
		</div>
	);
}
