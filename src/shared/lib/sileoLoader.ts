type SileoModule = typeof import("sileo");
type SileoApi = SileoModule["sileo"];

let sileoModulePromise: Promise<SileoModule> | null = null;
let loadedSileo: SileoApi | null = null;
const requestListeners = new Set<() => void>();

export function getLoadedSileo(): SileoApi | null {
	return loadedSileo;
}

export function onSileoRequested(listener: () => void): () => void {
	requestListeners.add(listener);
	return () => {
		requestListeners.delete(listener);
	};
}

export function loadSileoModule(): Promise<SileoModule> {
	for (const listener of requestListeners) {
		listener();
	}
	if (!sileoModulePromise) {
		sileoModulePromise = import("sileo").then((mod) => {
			loadedSileo = mod.sileo;
			return mod;
		});
	}
	return sileoModulePromise;
}
