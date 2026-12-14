import { useMutation, useQuery } from "convex/react";
import { useMemo } from "react";
import { api } from "../../convex/_generated/api";
import { mapConvexProject, type Project } from "../domain/project";

export function useProjects() {
	const convexProjects = useQuery(api.projects.list);
	const createProjectMutation = useMutation(api.projects.create);
	const removeProjectMutation = useMutation(api.projects.remove);

	const projects = useMemo<Project[]>(
		() => convexProjects?.map(mapConvexProject) ?? [],
		[convexProjects],
	);

	return {
		projects,
		convexProjects,
		createProjectMutation,
		removeProjectMutation,
	};
}
