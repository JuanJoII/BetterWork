import type { IconNode } from "morphicons/react";

/**
 * Lucide icon SVG node data (ISC license) for MorphIcon spring transitions.
 * Kept inline so we don't ship the vanilla `lucide` package alongside `lucide-react`.
 */

export const MONITOR_ICON_NODE: IconNode = [
	["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2" }],
	["line", { x1: "8", x2: "16", y1: "21", y2: "21" }],
	["line", { x1: "12", x2: "12", y1: "17", y2: "21" }],
];

export const MOON_ICON_NODE: IconNode = [
	[
		"path",
		{
			d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
		},
	],
];

export const SUN_ICON_NODE: IconNode = [
	["circle", { cx: "12", cy: "12", r: "4" }],
	["path", { d: "M12 2v2" }],
	["path", { d: "M12 20v2" }],
	["path", { d: "m4.93 4.93 1.41 1.41" }],
	["path", { d: "m17.66 17.66 1.41 1.41" }],
	["path", { d: "M2 12h2" }],
	["path", { d: "M20 12h2" }],
	["path", { d: "m6.34 17.66-1.41 1.41" }],
	["path", { d: "m19.07 4.93-1.41 1.41" }],
];

export const PANEL_LEFT_OPEN_ICON_NODE: IconNode = [
	["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
	["path", { d: "M9 3v18" }],
	["path", { d: "m14 9 3 3-3 3" }],
];

export const PANEL_LEFT_CLOSE_ICON_NODE: IconNode = [
	["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
	["path", { d: "M9 3v18" }],
	["path", { d: "m16 15-3-3 3-3" }],
];
