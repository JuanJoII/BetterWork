import { memo } from "react";

const LiquidGlassBackground = memo(function LiquidGlassBackground() {
	return (
		<div
			aria-hidden="true"
			className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
		>
			{/* Frosted specular surface gradient */}
			<div className="absolute inset-0 bg-gradient-to-br from-white/80 via-white/30 to-purple-100/45 dark:from-white/[0.08] dark:via-transparent dark:to-purple-500/[0.05]" />

			{/* Top liquid glass rim highlight */}
			<div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white dark:via-white/40 to-transparent" />

			{/* Static soft brand ambient halos (radial gradients fade smoothly without GPU blur filters or idle animation) */}
			<div className="absolute -right-24 -top-24 h-88 w-88 rounded-full bg-[radial-gradient(circle,rgba(245,158,11,0.22),rgba(234,179,8,0.08)_46%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(250,204,21,0.18),rgba(234,179,8,0.05)_46%,transparent_72%)]" />
			<div className="absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(147,51,234,0.2),rgba(124,58,237,0.07)_48%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(168,85,247,0.22),rgba(124,58,237,0.06)_48%,transparent_72%)]" />
			<div className="absolute right-1/4 top-1/2 -translate-y-1/2 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(236,72,153,0.14),transparent_70%)] dark:bg-[radial-gradient(circle,rgba(255,0,182,0.12),transparent_70%)]" />
		</div>
	);
});

export default LiquidGlassBackground;
