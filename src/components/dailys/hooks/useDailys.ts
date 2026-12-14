import { useMutation, useQuery } from "convex/react";
import { useMemo } from "react";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";
import { type Daily, mapConvexDaily } from "../../../domain/daily";
import { notify } from "../../../shared/lib/notify";
import { getTodayDateKey } from "../../../utils/date";

export function useDailys() {
	const convexDailys = useQuery(api.rituals.list);
	const createDailyMutation = useMutation(api.rituals.create);
	const removeDailyMutation = useMutation(api.rituals.remove);

	const today = getTodayDateKey();

	const dailys = useMemo<Daily[]>(
		() => convexDailys?.map(mapConvexDaily) ?? [],
		[convexDailys],
	);

	const createDaily = async (
		title: string,
		description: string,
	): Promise<boolean> => {
		const trimmedTitle = title.trim();
		if (!trimmedTitle) return false;

		try {
			await createDailyMutation({
				title: trimmedTitle,
				description: description.trim(),
				localDate: getTodayDateKey(),
			});

			notify.success({
				title: "¡Daily Añadido!",
				description: `"${trimmedTitle}" se ha integrado en tus hábitos diarios y tu tablero de hoy.`,
			});
			return true;
		} catch (err) {
			console.error(err);
			notify.error({
				title: "Error al crear daily",
				description: "No se pudo añadir el daily. Intenta de nuevo.",
			});
			return false;
		}
	};

	const deleteDaily = (id: string, title: string) => {
		notify.confirmDestructive({
			id: `delete-daily-${id}`,
			title: "¿Eliminar daily?",
			duration: 3000,
			description: `Se removerá el daily "${title}" de tus hábitos diarios y su tarea activa si existe. Pulsa 'Eliminar' para confirmar, o cierra esta alerta para cancelar.`,
			confirmLabel: "Eliminar",
			onConfirm: () => {
				removeDailyMutation({ id: id as Id<"rituals"> })
					.then(() => {
						notify.error({
							title: "Daily Eliminado",
							description: `"${title}" ha sido removido de tu rutina diaria.`,
						});
					})
					.catch((err) => {
						console.error("Error deleting daily:", err);
						notify.error({
							title: "Error al eliminar",
							description: "No se pudo eliminar el daily. Intenta de nuevo.",
						});
					});
			},
		});
	};

	return {
		dailys,
		today,
		createDaily,
		deleteDaily,
	};
}
