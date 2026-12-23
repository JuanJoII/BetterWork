import type { SileoButton, SileoOptions } from "sileo";
import { getLoadedSileo, loadSileoModule } from "./sileoLoader";
import { getErrorToastTheme, getSuccessToastTheme } from "./toast";

type SileoOptionsWithId = SileoOptions & { id?: string };

export interface NotifyOptions {
	id?: string;
	title: string;
	description?: string;
	duration?: number | null;
	button?: SileoButton;
}

export interface ConfirmDestructiveOptions {
	id: string;
	title: string;
	description: string;
	confirmLabel: string;
	duration?: number;
	onConfirm: () => void;
}

function toSileoOptions(options: SileoOptionsWithId): SileoOptions {
	return options as SileoOptions;
}

function withSileo(
	action: (sileo: typeof import("sileo")["sileo"]) => void,
): void {
	const cached = getLoadedSileo();
	if (cached) {
		action(cached);
		return;
	}
	void loadSileoModule()
		.then(({ sileo }) => {
			action(sileo);
		})
		.catch((err) => {
			console.error("Failed to load sileo:", err);
		});
}

export const notify = {
	success(options: NotifyOptions): void {
		const payload = toSileoOptions({
			...options,
			...getSuccessToastTheme(),
		});
		withSileo((sileo) => {
			sileo.success(payload);
		});
	},

	error(options: NotifyOptions): void {
		const payload = toSileoOptions({
			...options,
			...getErrorToastTheme(),
		});
		withSileo((sileo) => {
			sileo.error(payload);
		});
	},

	confirmDestructive({
		id,
		title,
		description,
		confirmLabel,
		duration = 5000,
		onConfirm,
	}: ConfirmDestructiveOptions): void {
		const payload = toSileoOptions({
			id,
			title,
			description,
			duration,
			...getErrorToastTheme(),
			button: {
				title: confirmLabel,
				onClick: () => {
					notify.dismiss(id);
					onConfirm();
				},
			},
		});
		withSileo((sileo) => {
			sileo.error(payload);
		});
	},

	dismiss(id: string): void {
		withSileo((sileo) => {
			sileo.dismiss(id);
		});
	},
};
