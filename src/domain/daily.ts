import type { Doc } from "../../convex/_generated/dataModel";
import type { TaskPriority } from "./task";

export interface Daily {
	id: string;
	title: string;
	description: string;
	lastCompletedDate?: string;
	lastSyncedDate?: string;
	createdAt: string;
}

export interface CompletedTask {
	id: string;
	title: string;
	description: string;
	priority: TaskPriority;
	projectId?: string;
	projectName: string;
	isRitual?: boolean;
	ritualId?: string;
	completedAt: number;
	completedDate: string;
}

export function mapConvexDaily(doc: Doc<"rituals">): Daily {
	return {
		id: doc._id,
		title: doc.title,
		description: doc.description,
		lastCompletedDate: doc.lastCompletedDate,
		lastSyncedDate: doc.lastSyncedDate,
		createdAt: doc.createdAt,
	};
}
