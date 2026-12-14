import { useEffect, useMemo, useRef, useState } from "react";
import type { Project } from "../../../domain/project";
import type { Task, TaskColumn } from "../../../domain/task";

export function useBoardFilters(tasks: Task[], projects: Project[]) {
	const [currentProjectId, setCurrentProjectId] = useState<string>("all");
	const [searchQuery, setSearchQuery] = useState<string>("");
	const previousProjectIdRef = useRef<string>(currentProjectId);

	// Always scroll back to the top of the page when switching projects
	useEffect(() => {
		if (previousProjectIdRef.current !== currentProjectId) {
			previousProjectIdRef.current = currentProjectId;
			if (typeof window !== "undefined") {
				window.scrollTo({ top: 0, behavior: "auto" });
			}
		}
	}, [currentProjectId]);

	const filteredTasks = useMemo(() => {
		const normalizedQuery = searchQuery.toLowerCase();
		return tasks.filter((t) => {
			const matchesSearch =
				t.title.toLowerCase().includes(normalizedQuery) ||
				t.description.toLowerCase().includes(normalizedQuery);
			const matchesProject =
				currentProjectId === "all" ||
				t.projectId === currentProjectId ||
				(!t.projectId && projects[0] && currentProjectId === projects[0].id);
			return matchesSearch && matchesProject;
		});
	}, [tasks, searchQuery, currentProjectId, projects]);

	const tasksByColumn = useMemo<Record<TaskColumn, Task[]>>(() => {
		const grouped: Record<TaskColumn, Task[]> = {
			pendiente: [],
			"en-proceso": [],
			finalizado: [],
		};
		for (const task of filteredTasks) {
			grouped[task.column].push(task);
		}
		return grouped;
	}, [filteredTasks]);

	const taskCountByProject = useMemo(() => {
		const counts: Record<string, number> = {};
		const fallbackProjectId = projects[0]?.id;
		for (const task of tasks) {
			const targetId = task.projectId || fallbackProjectId;
			if (targetId) {
				counts[targetId] = (counts[targetId] ?? 0) + 1;
			}
		}
		return counts;
	}, [tasks, projects]);

	return {
		currentProjectId,
		setCurrentProjectId,
		searchQuery,
		setSearchQuery,
		filteredTasks,
		tasksByColumn,
		taskCountByProject,
	};
}
