export function playCompletionChime() {
	let ctx: AudioContext | null = null;
	try {
		const AudioCtxClass =
			window.AudioContext ||
			/* biome-ignore lint/suspicious/noExplicitAny: webkitAudioContext fallback */
			(window as any).webkitAudioContext;
		if (!AudioCtxClass) return;

		ctx = new AudioCtxClass();
		const activeCtx = ctx;

		// Warm dual bell chime
		const osc1 = activeCtx.createOscillator();
		const osc2 = activeCtx.createOscillator();
		const gainNode = activeCtx.createGain();

		osc1.type = "sine";
		osc1.frequency.setValueAtTime(880, activeCtx.currentTime); // A5

		osc2.type = "sine";
		osc2.frequency.setValueAtTime(1320, activeCtx.currentTime); // E6

		gainNode.gain.setValueAtTime(0, activeCtx.currentTime);
		gainNode.gain.linearRampToValueAtTime(0.25, activeCtx.currentTime + 0.08);
		gainNode.gain.exponentialRampToValueAtTime(
			0.0001,
			activeCtx.currentTime + 1.8,
		);

		osc1.connect(gainNode);
		osc2.connect(gainNode);
		gainNode.connect(activeCtx.destination);

		const cleanup = () => {
			osc1.onended = null;
			try {
				osc1.disconnect();
				osc2.disconnect();
				gainNode.disconnect();
			} catch {
				// Ignore already-disconnected audio nodes
			}
			if (activeCtx.state !== "closed") {
				void activeCtx.close().catch(() => {});
			}
		};

		osc1.onended = cleanup;

		osc1.start();
		osc2.start();
		osc1.stop(activeCtx.currentTime + 2.0);
		osc2.stop(activeCtx.currentTime + 2.0);
	} catch (e) {
		if (ctx && ctx.state !== "closed") {
			void ctx.close().catch(() => {});
		}
		console.error("AudioContext chime blocked or failed", e);
	}
}
