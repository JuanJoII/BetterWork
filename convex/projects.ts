import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getOwnedDoc, requireUserId } from "./lib/auth";
import {
	ensureDefaultProjectForUser,
	isDefaultProjectDoc,
} from "./model/projects";

export const list = query({
	args: {},
	handler: async (ctx) => {
		const userId = await getAuthUserId(ctx);
		if (!userId) {
			return [];
		}
		return await ctx.db
			.query("projects")
			.withIndex("by_userId", (q) => q.eq("userId", userId))
			.collect();
	},
});

export const ensureDefault = mutation({
	args: {},
	handler: async (ctx) => {
		const userId = await requireUserId(ctx);
		return await ensureDefaultProjectForUser(ctx, userId);
	},
});

export const create = mutation({
	args: {
		name: v.string(),
		icon: v.optional(v.string()),
	},
	handler: async (ctx, args) => {
		const userId = await requireUserId(ctx);
		const id = await ctx.db.insert("projects", {
			userId,
			name: args.name,
			...(args.icon ? { icon: args.icon } : {}),
			createdAt: new Date().toISOString(),
		});
		return id;
	},
});

export const remove = mutation({
	args: { id: v.id("projects") },
	handler: async (ctx, args) => {
		const userId = await requireUserId(ctx);
		const project = await getOwnedDoc(ctx, args.id, userId);

		if (isDefaultProjectDoc(project)) {
			throw new Error("Cannot delete default project");
		}

		// Cascading delete: Find and delete all tasks belonging to this project
		const tasks = await ctx.db
			.query("tasks")
			.withIndex("by_projectId", (q) => q.eq("projectId", args.id))
			.collect();
		for (const task of tasks) {
			await ctx.db.delete(task._id);
		}

		// Finally delete the project itself
		await ctx.db.delete(args.id);
	},
});


