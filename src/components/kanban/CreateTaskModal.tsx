import { useEffect, useState } from "react";
import { cyclePriority, PRIORITY_LABEL } from "../../domain/priority";
import { type Project, resolveTargetProjectId } from "../../domain/project";
import type { Task } from "../../domain/task";
import ModalShell from "#/shared/ui/ModalShell";
import NoteForm from "#/shared/ui/NoteForm";

interface CreateTaskModalProps {
	isOpen: boolean;
	onClose: () => void;
	projects: Project[];
	currentProjectId: string;
	onSubmit: (
		title: string,
		desc: string,
		priority: Task["priority"],
		projectId: string,
	) => void;
}

export default function CreateTaskModal({
	isOpen,
	onClose,
	projects,
	currentProjectId,
	onSubmit,
}: CreateTaskModalProps) {
	const [title, setTitle] = useState("");
	const [desc, setDesc] = useState("");
	const [priority, setPriority] = useState<Task["priority"]>("medium");

	useEffect(() => {
		if (!isOpen) return;
		setTitle("");
		setDesc("");
		setPriority("medium");
	}, [isOpen]);

	const targetProjectId = resolveTargetProjectId(projects, currentProjectId);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim() || !targetProjectId) return;
		onSubmit(title.trim(), desc.trim(), priority, targetProjectId);
	};

	return (
		<ModalShell
			isOpen={isOpen}
			onClose={onClose}
			ariaLabel="Crear nota adhesiva"
			tone={priority}
			onPrevTone={() => setPriority((p) => cyclePriority(p, "prev"))}
			onNextTone={() => setPriority((p) => cyclePriority(p, "next"))}
		>
			<NoteForm
				idPrefix="add"
				tone={priority}
				badgeLabel={PRIORITY_LABEL[priority]}
				showPriorityGuideAttr
				titlePlaceholder="Título de la nota..."
				descriptionPlaceholder="Escribe tu nota aquí..."
				submitLabel="Guardar Nota"
				title={title}
				description={desc}
				onTitleChange={setTitle}
				onDescriptionChange={setDesc}
				onCancel={onClose}
				onSubmit={handleSubmit}
				autoFocus={isOpen}
			/>
		</ModalShell>
	);
}
