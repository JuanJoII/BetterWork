import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import NoteForm from "./NoteForm";

describe("NoteForm", () => {
	afterEach(() => {
		cleanup();
	});

	it("renders fields, disables submit while title is empty, and fires callbacks", () => {
		const onTitleChange = vi.fn();
		const onDescriptionChange = vi.fn();
		const onCancel = vi.fn();
		const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());

		const { rerender } = render(
			<NoteForm
				idPrefix="test"
				tone="medium"
				badgeLabel="Media"
				titlePlaceholder="Título de la nota..."
				descriptionPlaceholder="Escribe tu nota aquí..."
				submitLabel="Guardar Nota"
				title=""
				description=""
				onTitleChange={onTitleChange}
				onDescriptionChange={onDescriptionChange}
				onCancel={onCancel}
				onSubmit={onSubmit}
			/>,
		);

		const submitBtn = screen.getByRole("button", {
			name: "Guardar Nota",
		}) as HTMLButtonElement;
		expect(submitBtn.disabled).toBe(true);
		expect(screen.getByText("Media")).toBeTruthy();

		fireEvent.change(screen.getByLabelText("Título"), {
			target: { value: "Nueva tarea" },
		});
		expect(onTitleChange).toHaveBeenCalledWith("Nueva tarea");

		fireEvent.change(screen.getByLabelText("Descripción"), {
			target: { value: "Detalles" },
		});
		expect(onDescriptionChange).toHaveBeenCalledWith("Detalles");

		fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
		expect(onCancel).toHaveBeenCalledTimes(1);

		rerender(
			<NoteForm
				idPrefix="test"
				tone="high"
				badgeLabel="Urgente"
				titlePlaceholder="Título de la nota..."
				descriptionPlaceholder="Escribe tu nota aquí..."
				submitLabel="Guardar Nota"
				title="Nueva tarea"
				description="Detalles"
				onTitleChange={onTitleChange}
				onDescriptionChange={onDescriptionChange}
				onCancel={onCancel}
				onSubmit={onSubmit}
			/>,
		);

		expect(submitBtn.disabled).toBe(false);
		fireEvent.click(submitBtn);
		expect(onSubmit).toHaveBeenCalledTimes(1);
	});
});
