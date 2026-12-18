import { createFileRoute } from "@tanstack/react-router";
import AuthGuard from "../components/AuthGuard";
import FocusRoom from "#/features/focus/components/FocusRoom";

interface FocusSearch {
	task?: string;
}

export const Route = createFileRoute("/focus")({
	validateSearch: (search: Record<string, unknown>): FocusSearch => {
		const task =
			typeof search.task === "string" && search.task.trim()
				? search.task
				: undefined;
		return task ? { task } : {};
	},
	component: FocusPage,
});

function FocusPage() {
	const { task } = Route.useSearch();
	return (
		<AuthGuard>
			<FocusRoom initialTaskId={task} />
		</AuthGuard>
	);
}
