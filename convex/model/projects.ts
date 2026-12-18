import type { Doc, Id } from "../_generated/dataModel";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export const DEFAULT_PROJECT_NAME = "General";

export function isDefaultProjectDoc(
	project: Pick<Doc<"projects">, "name" | "isDefault">,
): boolean {
	if (project.isDefault === true) {
		return true;
	}
	const normalized = project.name.trim().toLowerCase();
	return normalized === "general" || normalized === "tablero general";
}

export function findDefaultProjectInList<
	T extends Pick<Doc<"projects">, "name" | "isDefault">,
>(projects: T[]): T | null {
	return (
		projects.find((project) => project.isDefault === true) ??
		projects.find((project) => isDefaultProjectDoc(project)) ??
		projects[0] ??
		null
	);
}

export async function getDefaultProject(
	ctx: QueryCtx | MutationCtx,
	userId: Id<"users">,
): Promise<Doc<"projects"> | null> {
	const projects = await ctx.db
		.query("projects")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.collect();

	return findDefaultProjectInList(projects);
}

export async function ensureDefaultProjectForUser(
	ctx: MutationCtx,
	userId: Id<"users">,
): Promise<Id<"projects">> {
	const projects = await ctx.db
		.query("projects")
		.withIndex("by_userId", (q) => q.eq("userId", userId))
		.collect();

	const existingDefault = findDefaultProjectInList(projects);
	if (existingDefault) {
		if (
			existingDefault.isDefault !== true &&
			isDefaultProjectDoc(existingDefault)
		) {
			await ctx.db.patch(existingDefault._id, { isDefault: true });
		}
		return existingDefault._id;
	}

	return await ctx.db.insert("projects", {
		userId,
		name: DEFAULT_PROJECT_NAME,
		isDefault: true,
		createdAt: new Date().toISOString(),
	});
}
