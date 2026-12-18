import type { Doc } from "../../convex/_generated/dataModel";

export interface Project {
	id: string;
	name: string;
	icon?: string;
	isDefault?: boolean;
	createdAt: string;
}

export const GENERAL_BOARD_LABEL = "Tablero General";

export function isDefaultGeneralProject(
	project: Pick<Project, "name" | "isDefault">,
): boolean {
	if (project.isDefault === true) return true;
	const normalized = project.name.trim().toLowerCase();
	return normalized === "general" || normalized === "tablero general";
}

export function getProjectDisplayName(
	project: Pick<Project, "name" | "isDefault">,
): string {
	return isDefaultGeneralProject(project) ? GENERAL_BOARD_LABEL : project.name;
}

export function resolveTargetProjectId(
	projects: Project[],
	currentProjectId: string,
): string | null {
	if (currentProjectId !== "all") {
		return currentProjectId;
	}
	return projects.find(isDefaultGeneralProject)?.id ?? projects[0]?.id ?? null;
}

export function mapConvexProject(doc: Doc<"projects">): Project {
	return {
		id: doc._id,
		name: doc.name,
		icon: doc.icon,
		isDefault: doc.isDefault,
		createdAt: doc.createdAt,
	};
}
