import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export function normalizeTitle(title: string): string {
	return title.trim().toLowerCase();
}

export function taskMatchesRitual(
	task: Pick<Doc<"tasks">, "ritualId" | "isRitual" | "title">,
	ritual: Pick<Doc<"rituals">, "_id" | "title">,
): boolean {
	if (task.ritualId === ritual._id) {
		return true;
	}
	return (
		task.isRitual === true &&
		!task.ritualId &&
		normalizeTitle(task.title) === normalizeTitle(ritual.title)
	);
}

export async function findMatchingRitualForTask(
	ctx: QueryCtx | MutationCtx,
	userId: Id<"users">,
	task: Pick<Doc<"tasks">, "ritualId" | "isRitual" | "title">,
): Promise<Doc<"rituals"> | null> {
	if (task.ritualId) {
		const candidate = await ctx.db.get(task.ritualId);
		if (candidate && candidate.userId === userId) {
			return candidate;
		}
		return null;
	}

	if (!task.isRitual) {
		return null;
	}

	const userRituals = await ctx.db
		.query("rituals")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.collect();
	const targetTitle = normalizeTitle(task.title);
	return (
		userRituals.find((ritual) => normalizeTitle(ritual.title) === targetTitle) ??
		null
	);
}

export async function findUserRitualTasks(
	ctx: QueryCtx | MutationCtx,
	userId: Id<"users">,
): Promise<Doc<"tasks">[]> {
	return await ctx.db
		.query("tasks")
		.withIndex("by_userId_and_isRitual", (q) =>
			q.eq("userId", userId).eq("isRitual", true),
		)
		.collect();
}

export async function findLinkedTasksForRitual(
	ctx: QueryCtx | MutationCtx,
	userId: Id<"users">,
	ritual: Doc<"rituals">,
): Promise<Doc<"tasks">[]> {
	const ritualTasks = await findUserRitualTasks(ctx, userId);
	return ritualTasks.filter((task) => taskMatchesRitual(task, ritual));
}
