import { useEffect, useState } from "react";
import { cyclePriority, PRIORITY_LABEL } from "../../domain/priority";
import type { Project } from "../../domain/project";
import type { Task } from "../../domain/task";
import ModalShell, { type ModalAnchorRect } from "#/shared/ui/ModalShell";
import NoteForm from "#/shared/ui/NoteForm";

interface EditTaskModalProps {
	task: Task | null;
	anchorRect?: ModalAnchorRect | null;
	onClose: () => void;
	projects: Project[];
	onSubmit: (updatedTask: Task) => void;
}

export default function EditTaskModal({
	task,
	anchorRect = null,
	onClose,
	onSubmit,
}: EditTaskModalProps) {
	const [title, setTitle] = useState("");
	const [desc, setDesc] = useState("");
	const [priority, setPriority] = useState<Task["priority"]>("medium");

	useEffect(() => {
		if (!task) return;
		setTitle(task.title);
		setDesc(task.description);
		setPriority(task.priority);
	}, [task]);

	if (!task) return null;

	const isDaily = !!task.isRitual;
	const toneKey = isDaily ? "daily" : priority;

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) return;
		onSubmit({
			...task,
			title: title.trim(),
			description: desc.trim(),
			priority,
		});
	};

	return (
		<ModalShell
			isOpen={true}
			onClose={onClose}
			ariaLabel="Editar nota adhesiva"
			tone={toneKey}
			anchorRect={anchorRect}
			onPrevTone={
				isDaily ? undefined : () => setPriority((p) => cyclePriority(p, "prev"))
			}
			onNextTone={
				isDaily ? undefined : () => setPriority((p) => cyclePriority(p, "next"))
			}
		>
			<NoteForm
				idPrefix="edit"
				tone={toneKey}
				badgeLabel={isDaily ? "DAILY" : PRIORITY_LABEL[priority]}
				showPriorityGuideAttr
				titlePlaceholder="Título de la nota..."
				descriptionPlaceholder="Escribe tu nota aquí..."
				submitLabel="Actualizar Nota"
				title={title}
				description={desc}
				onTitleChange={setTitle}
				onDescriptionChange={setDesc}
				onCancel={onClose}
				onSubmit={handleSubmit}
				autoFocus={true}
			/>
		</ModalShell>
	);
}
