import { createFileRoute } from "@tanstack/react-router";
import KanbanBoard from "#/features/board/components/KanbanBoard";

export const Route = createFileRoute("/_authed/")({
	component: KanbanBoard,
});
