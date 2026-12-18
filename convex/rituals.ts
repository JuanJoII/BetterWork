import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOwnedDoc, requireUserId } from "./lib/auth";
import {
	findLinkedTasksForRitual,
	findUserRitualTasks,
	taskMatchesRitual,
} from "./model/rituals";

export const list = query({
	args: {},
	handler: async (ctx) => {
		const userId = await getAuthUserId(ctx);
		if (!userId) {
			return [];
		}
		return await ctx.db
			.query("rituals")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();
	},
});

export const create = mutation({
	args: {
		title: v.string(),
		description: v.string(),
		localDate: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const userId = await requireUserId(ctx);
		const nowIso = new Date().toISOString();
		const ritualId = await ctx.db.insert("rituals", {
			userId,
			title: args.title,
			description: args.description,
			lastSyncedDate: args.localDate,
			createdAt: nowIso,
		});

		// Automatically create today's active task instance in the user's default project
		const defaultProject = await ctx.db
			.query("projects")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();

		if (defaultProject) {
			await ctx.db.insert("tasks", {
				userId,
				title: args.title,
				description: args.description,
				priority: "medium",
				column: "pendiente",
				projectId: defaultProject._id,
				isRitual: true,
				ritualId,
				createdAt: nowIso,
			});
		}

		return ritualId;
	},
});

export const syncForDate = mutation({
	args: {
		localDate: v.string(),
	},
	handler: async (ctx, args) => {
		const userId = await requireUserId(ctx);

		const defaultProject = await ctx.db
			.query("projects")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.first();

		if (!defaultProject) {
			return { created: 0, reset: 0 };
		}

		const rituals = await ctx.db
			.query("rituals")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();

		if (rituals.length === 0) {
			return { created: 0, reset: 0 };
		}

		const ritualTasks = await findUserRitualTasks(ctx, userId);

		let created = 0;
		let reset = 0;

		for (const ritual of rituals) {
			// If already completed today, never recreate it today
			if (ritual.lastCompletedDate === args.localDate) {
				if (ritual.lastSyncedDate !== args.localDate) {
					await ctx.db.patch(ritual._id, {
						lastSyncedDate: args.localDate,
					});
				}
				continue;
			}

			const matchingTasks = ritualTasks.filter((task) =>
				taskMatchesRitual(task, ritual),
			);

			if (matchingTasks.length > 0) {
				const isNewDay = ritual.lastSyncedDate !== args.localDate;
				for (const task of matchingTasks) {
					if (isNewDay && task.column === "finalizado") {
						await ctx.db.patch(task._id, {
							column: "pendiente",
							ritualId: ritual._id,
						});
						reset += 1;
					} else if (!task.ritualId) {
						await ctx.db.patch(task._id, { ritualId: ritual._id });
					}
				}
				if (isNewDay) {
					await ctx.db.patch(ritual._id, {
						lastSyncedDate: args.localDate,
					});
				}
			} else {
				await ctx.db.insert("tasks", {
					userId,
					title: ritual.title,
					description: ritual.description,
					priority: "medium",
					column: "pendiente",
					projectId: defaultProject._id,
					isRitual: true,
					ritualId: ritual._id,
					createdAt: new Date().toISOString(),
				});
				await ctx.db.patch(ritual._id, {
					lastSyncedDate: args.localDate,
				});
				created += 1;
			}
		}

		return { created, reset };
	},
});

export const remove = mutation({
	args: { id: v.id("rituals") },
	handler: async (ctx, args) => {
		const userId = await requireUserId(ctx);
		const ritual = await getOwnedDoc(ctx, args.id, userId);

		// Cascade delete any active task instances linked to this daily
		const linkedTasks = await findLinkedTasksForRitual(ctx, userId, ritual);
		for (const task of linkedTasks) {
			await ctx.db.delete(task._id);
		}

		await ctx.db.delete(args.id);
	},
});
