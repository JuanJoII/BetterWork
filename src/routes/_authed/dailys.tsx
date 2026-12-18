import { createFileRoute } from "@tanstack/react-router";
import DailysBoard from "#/features/dailys/components/DailysBoard";

export const Route = createFileRoute("/_authed/dailys")({
	component: DailysBoard,
});
