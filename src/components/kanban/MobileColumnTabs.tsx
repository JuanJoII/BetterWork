import { COLUMNS, type Task, type TaskColumn } from "../../domain/task";

interface MobileColumnTabsProps {
	activeColumn: TaskColumn;
	tasksByColumn: Record<TaskColumn, Task[]>;
	onSelectColumn: (colId: TaskColumn) => void;
}

export default function MobileColumnTabs({
	activeColumn,
	tasksByColumn,
	onSelectColumn,
}: MobileColumnTabsProps) {
	return (
		<div
			role="tablist"
			aria-label="Columnas del tablero"
			className="md:hidden sticky top-[4.5rem] z-30 mb-3 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--line)] bg-white/88 dark:bg-slate-900/82 p-1.5 backdrop-blur-xl shadow-sm"
		>
			{COLUMNS.map((col) => {
				const count = tasksByColumn[col.id].length;
				const isActive = activeColumn === col.id;

				return (
					<button
						key={col.id}
						type="button"
						role="tab"
						aria-selected={isActive}
						onClick={() => onSelectColumn(col.id)}
						className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 text-[11px] font-extrabold transition cursor-pointer ${
							isActive
								? col.mobileTabActive
								: "border-transparent text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
						}`}
					>
						<span className="truncate">{col.title}</span>
						<span className="rounded-full bg-slate-900/8 dark:bg-white/10 px-1.5 py-0.5 text-[10px] font-black leading-none">
							{count}
						</span>
					</button>
				);
			})}
		</div>
	);
}
