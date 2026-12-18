import { Plus, Zap } from "lucide-react";
import { useState } from "react";
import ModalShell from "#/shared/ui/ModalShell";
import NoteForm from "#/shared/ui/NoteForm";
import DailyCard from "./DailyCard";
import { useDailys } from "../hooks/useDailys";

export default function DailysBoard() {
	const { dailys, today, createDaily, deleteDaily } = useDailys();

	const [showAddModal, setShowAddModal] = useState(false);
	const [newTitle, setNewTitle] = useState("");
	const [newDesc, setNewDesc] = useState("");

	const handleAddDaily = async (e: React.FormEvent) => {
		e.preventDefault();
		const created = await createDaily(newTitle, newDesc);
		if (created) {
			setNewTitle("");
			setNewDesc("");
			setShowAddModal(false);
		}
	};

	return (
		<main className="page-wrap px-2 sm:px-4 pt-5 sm:pt-8 lg:pt-12 pb-6 md:pb-0 max-w-5xl mx-auto">
			{/* Explanation Area */}
			<section className="mb-5 sm:mb-8 rounded-3xl border border-(--line) bg-(--surface-strong)/80 backdrop-blur-md p-5 sm:p-6 shadow-sm relative">
				<div className="flex items-center gap-3 mb-2.5 sm:mb-3">
					<h1 className="display-title m-0 text-xl sm:text-2xl font-black text-(--sea-ink) font-serif">
						¿Qué es un Daily?
					</h1>
				</div>
				<p className="m-0 text-[13px] sm:text-sm leading-relaxed text-(--sea-ink-soft) font-medium max-w-3xl">
					Los dailys son tus hábitos recurrentes diarios. Al agregarlos en esta
					sección se incorporarán automáticamente en tu columna de{" "}
					<strong>Pendiente</strong> en el Tablero principal. Cada mañana al
					ingresar a la aplicación, todos tus dailys completados volverán a
					estar activos para ayudarte a mantener tus metas.
				</p>
			</section>

			{/* Dedicated Dailys Board Column */}
			<div className="flex flex-col rounded-3xl border border-(--line) bg-(--surface-strong)/80 backdrop-blur-sm p-4 sm:p-6 shadow-sm dot-grid min-h-105 sm:min-h-125 w-full">
				<div className="mb-4 flex items-center justify-between border-b border-(--line) pb-4">
					<div>
						<h2 className="display-title m-0 text-lg font-black tracking-tight text-(--sea-ink) flex items-center gap-2">
							<span>Mis Dailys</span>
						</h2>
					</div>
					<span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-400/20 text-xs font-black text-amber-800 border border-amber-500/35 dark:bg-yellow-400/20 dark:text-yellow-400 dark:border-yellow-400/35 shadow-[0_0_10px_rgba(234,179,8,0.15)]">
						{dailys.length}
					</span>
				</div>

				<button
					type="button"
					onClick={() => setShowAddModal(true)}
					className="mb-6 flex w-full items-center justify-center gap-1 rounded-2xl border border-dashed border-purple-500/40 bg-purple-500/8 py-3 text-xs font-extrabold text-purple-800 hover:border-purple-500 hover:bg-purple-500/15 dark:border-purple-500/25 dark:bg-purple-500/5 dark:text-purple-300 dark:hover:border-purple-400 dark:hover:bg-purple-500/10 transition cursor-pointer"
				>
					<Plus className="h-4 w-4" />
					<span>Añadir Daily</span>
				</button>

				<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
					{dailys.length > 0 ? (
						dailys.map((daily) => (
							<DailyCard
								key={daily.id}
								daily={daily}
								completedToday={daily.lastCompletedDate === today}
								onDelete={deleteDaily}
							/>
						))
					) : (
						<div className="col-span-1 sm:col-span-2 flex flex-col items-center justify-center py-16 text-center text-(--sea-ink-soft) border border-dashed border-(--line) rounded-2xl opacity-60">
							<Zap className="h-8 w-8 opacity-30 mb-2" />
							<span className="text-xs font-bold">
								No tienes dailys activos
							</span>
						</div>
					)}
				</div>
			</div>

			<ModalShell
				isOpen={showAddModal}
				onClose={() => setShowAddModal(false)}
				ariaLabel="Crear daily"
				tone="daily"
			>
				<NoteForm
					idPrefix="modal-daily"
					tone="daily"
					badgeLabel="DAILY"
					titleLabel="Nombre del Daily"
					titlePlaceholder="Ej. Revisar bandeja de Gmail"
					descriptionPlaceholder="Instrucciones breves o rutina diaria..."
					submitLabel="Crear Daily"
					title={newTitle}
					description={newDesc}
					onTitleChange={setNewTitle}
					onDescriptionChange={setNewDesc}
					onCancel={() => setShowAddModal(false)}
					onSubmit={handleAddDaily}
					autoFocus={showAddModal}
				/>
			</ModalShell>
		</main>
	);
}
