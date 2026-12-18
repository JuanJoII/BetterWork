import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect, useRef } from "react";
import { getTodayDateKey } from "#/shared/lib/date";
import { api } from "../../../../convex/_generated/api";
import type { Doc } from "../../../../convex/_generated/dataModel";

function normalizeTitle(title: string): string {
	return title.trim().toLowerCase();
}

interface UseDailySyncParams {
	convexProjects: Doc<"projects">[] | undefined;
	convexTasks: Doc<"tasks">[] | undefined;
	createProjectMutation: (args: {
		name: string;
		icon?: string;
	}) => Promise<unknown>;
}

export function useDailySync({
	convexProjects,
	convexTasks,
	createProjectMutation,
}: UseDailySyncParams) {
	const { isLoading, isAuthenticated } = useConvexAuth();
	const convexRituals = useQuery(api.rituals.list);
	const syncDailysMutation = useMutation(api.rituals.syncForDate);

	// Auto-create default project for new users
	useEffect(() => {
		if (
			!isLoading &&
			isAuthenticated &&
			convexProjects !== undefined &&
			convexProjects.length === 0
		) {
			const createDefaultProject = async () => {
				try {
					await createProjectMutation({ name: "General" });
				} catch (e) {
					console.error("Error creating default project:", e);
				}
			};
			createDefaultProject();
		}
	}, [isLoading, isAuthenticated, convexProjects, createProjectMutation]);

	const inFlightSyncKeyRef = useRef<string | null>(null);

	// Server-authoritative daily synchronization in Convex
	useEffect(() => {
		if (
			isLoading ||
			!isAuthenticated ||
			!convexRituals ||
			!convexTasks ||
			!convexProjects ||
			convexProjects.length === 0 ||
			convexRituals.length === 0
		) {
			return;
		}

		const today = getTodayDateKey();
		const needsSync = (convexRituals as Doc<"rituals">[]).some((ritual) => {
			if (ritual.lastCompletedDate === today) {
				return false;
			}

			const targetTitle = normalizeTitle(ritual.title);
			const matchingTasks = (convexTasks as Doc<"tasks">[]).filter(
				(t) =>
					t.ritualId === ritual._id ||
					(t.isRitual &&
						!t.ritualId &&
						normalizeTitle(t.title) === targetTitle),
			);

			if (matchingTasks.length === 0) {
				return true;
			}

			const isNewDay = ritual.lastSyncedDate !== today;
			if (isNewDay && matchingTasks.some((t) => t.column === "finalizado")) {
				return true;
			}

			return false;
		});

		if (!needsSync) {
			return;
		}

		const syncKey = `${today}:${convexRituals.length}:${convexTasks.length}`;
		if (inFlightSyncKeyRef.current === syncKey) {
			return;
		}

		inFlightSyncKeyRef.current = syncKey;
		syncDailysMutation({ localDate: today })
			.catch((e) => {
				console.error("Error syncing dailys:", e);
			})
			.finally(() => {
				if (inFlightSyncKeyRef.current === syncKey) {
					inFlightSyncKeyRef.current = null;
				}
			});
	}, [
		isLoading,
		isAuthenticated,
		convexRituals,
		convexTasks,
		convexProjects,
		syncDailysMutation,
	]);
}
