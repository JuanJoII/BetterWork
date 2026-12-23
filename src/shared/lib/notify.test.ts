import { beforeEach, describe, expect, it, vi } from "vitest";
import { notify } from "./notify";

const { mockSileo } = vi.hoisted(() => ({
	mockSileo: {
		success: vi.fn(() => "toast-id"),
		error: vi.fn(() => "toast-id"),
		dismiss: vi.fn(),
	},
}));

vi.mock("sileo", () => ({
	sileo: mockSileo,
}));

describe("notify", () => {
	beforeEach(() => {
		vi.clearAllMocks();
	});

	it("applies the success toast theme and forwards options to sileo.success", async () => {
		notify.success({
			title: "¡Nota Creada!",
			description: "Guardada correctamente",
		});

		await vi.waitFor(() => {
			expect(mockSileo.success).toHaveBeenCalledWith(
				expect.objectContaining({
					title: "¡Nota Creada!",
					description: "Guardada correctamente",
					fill: expect.any(String),
					styles: expect.objectContaining({
						title: expect.stringContaining("bw-toast-title-success"),
					}),
				}),
			);
		});
	});

	it("applies the error toast theme and forwards options to sileo.error", async () => {
		notify.error({
			title: "Error",
			description: "Algo falló",
		});

		await vi.waitFor(() => {
			expect(mockSileo.error).toHaveBeenCalledWith(
				expect.objectContaining({
					title: "Error",
					description: "Algo falló",
					fill: expect.any(String),
					styles: expect.objectContaining({
						title: expect.stringContaining("bw-toast-title-error"),
					}),
				}),
			);
		});
	});

	it("dismisses confirmation toast before invoking onConfirm", async () => {
		const onConfirm = vi.fn();

		notify.confirmDestructive({
			id: "delete-task-1",
			title: "¿Eliminar nota?",
			description: "Acción irreversible",
			confirmLabel: "Eliminar",
			onConfirm,
		});

		await vi.waitFor(() => {
			expect(mockSileo.error).toHaveBeenCalledTimes(1);
		});
		const passedOpts = (mockSileo.error.mock.calls[0] as unknown[])[0] as {
			id: string;
			button: { title: string; onClick: () => void };
		};
		expect(passedOpts.id).toBe("delete-task-1");
		expect(passedOpts.button.title).toBe("Eliminar");

		passedOpts.button.onClick();
		await vi.waitFor(() => {
			expect(mockSileo.dismiss).toHaveBeenCalledWith("delete-task-1");
		});
		expect(onConfirm).toHaveBeenCalledTimes(1);
	});
});
