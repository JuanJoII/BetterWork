import { createFileRoute, Outlet } from "@tanstack/react-router";
import AuthGuard from "#/features/auth/components/AuthGuard";

export const Route = createFileRoute("/_authed")({
	component: AuthedLayout,
});

function AuthedLayout() {
	return (
		<AuthGuard>
			<Outlet />
		</AuthGuard>
	);
}
