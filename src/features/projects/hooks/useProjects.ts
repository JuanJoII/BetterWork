import { useMutation, useQuery } from "convex/react";
import { useMemo } from "react";
import { mapConvexProject, type Project } from "#/domain/project";
import { api } from "../../../../convex/_generated/api";

export function useProjects() {
	const convexProjects = useQuery(api.projects.list);
	const ensureDefaultProjectMutation = useMutation(api.projects.ensureDefault);
	const createProjectMutation = useMutation(api.projects.create);
	const removeProjectMutation = useMutation(api.projects.remove);

	const projects = useMemo<Project[]>(
		() => convexProjects?.map(mapConvexProject) ?? [],
		[convexProjects],
	);

	return {
		projects,
		convexProjects,
		ensureDefaultProjectMutation,
		createProjectMutation,
		removeProjectMutation,
	};
}
