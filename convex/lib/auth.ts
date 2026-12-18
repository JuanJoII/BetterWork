import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

type OwnedTableName = "projects" | "tasks" | "rituals" | "completedTasks";

export async function requireUserId(
	ctx: QueryCtx | MutationCtx,
): Promise<Id<"users">> {
	const userId = await getAuthUserId(ctx);
	if (!userId) {
		throw new Error("Not authenticated");
	}
	return userId;
}

export async function getOwnedDoc<T extends OwnedTableName>(
	ctx: QueryCtx | MutationCtx,
	id: Id<T>,
	userId: Id<"users">,
): Promise<Doc<T>> {
	const doc = await ctx.db.get(id);
	if (!doc || doc.userId !== userId) {
		throw new Error("Unauthorized");
	}
	return doc;
}
