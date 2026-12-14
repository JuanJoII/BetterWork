import { Check, Trash2 } from "lucide-react";
import type { Daily } from "../../domain/daily";
import StickyNote from "../../shared/ui/StickyNote";

interface DailyCardProps {
	daily: Daily;
	completedToday: boolean;
	onDelete: (id: string, title: string) => void;
}

export default function DailyCard({
	daily,
	completedToday,
	onDelete,
}: DailyCardProps) {
	return (
		<StickyNote
			tone="daily"
			tapeSize="lg"
			className="p-5 flex flex-col justify-between transition-all duration-300"
		>
			<div>
				<div className="relative z-10 mb-3 flex items-center justify-between text-[10px] font-black uppercase tracking-wider">
					<span className="font-black text-purple-700 dark:text-purple-400">
						Hábito Diario
					</span>
					<div className="flex items-center gap-1.5">
						{completedToday && (
							<span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-emerald-400/50 bg-emerald-100 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300 font-black">
								<Check className="h-3 w-3" />
								Completado hoy
							</span>
						)}
						<span className="px-2 py-0.5 rounded border border-purple-300 bg-purple-100 text-purple-800 dark:border-purple-500/40 dark:bg-purple-500/20 dark:text-purple-300 font-black animate-pulse">
							DAILY
						</span>
					</div>
				</div>

				<h3 className="m-0 text-base font-black leading-snug text-purple-900 dark:text-purple-300">
					{daily.title}
				</h3>

				<p className="mt-2 mb-4 text-[13px] sm:text-sm leading-relaxed opacity-90 dark:opacity-85 font-medium text-slate-700 dark:text-slate-300">
					{daily.description}
				</p>
			</div>

			<div className="border-t border-purple-300/60 dark:border-purple-500/10 pt-3.5 flex items-center justify-end text-purple-700 dark:text-purple-400/75">
				<button
					type="button"
					onClick={() => onDelete(daily.id, daily.title)}
					className="flex h-9 w-9 sm:h-auto sm:w-auto items-center justify-center p-2 sm:p-1.5 rounded-xl sm:rounded-lg border border-red-500/20 sm:border-transparent hover:bg-red-500/15 text-red-600/85 hover:text-red-700 dark:hover:bg-red-500/20 dark:text-red-400/80 dark:hover:text-red-400 transition active:scale-95 cursor-pointer"
					title="Eliminar Daily"
					aria-label={`Eliminar daily ${daily.title}`}
				>
					<Trash2 className="h-4 w-4" />
				</button>
			</div>
		</StickyNote>
	);
}
