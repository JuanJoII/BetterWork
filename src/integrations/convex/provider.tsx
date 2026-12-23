import { ConvexAuthProvider } from "@convex-dev/auth/react";
import { ConvexReactClient } from "convex/react";

const CONVEX_URL = import.meta.env.VITE_CONVEX_URL;
if (!CONVEX_URL) {
	console.error("missing envar VITE_CONVEX_URL");
}

let convexClient: ConvexReactClient | null = null;

function getConvexClient(): ConvexReactClient {
	if (!convexClient) {
		convexClient = new ConvexReactClient(CONVEX_URL);
	}
	return convexClient;
}

export default function AppConvexProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<ConvexAuthProvider client={getConvexClient()}>
			{children}
		</ConvexAuthProvider>
	);
}
