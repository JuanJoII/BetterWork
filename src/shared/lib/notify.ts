import { type SileoButton, type SileoOptions, sileo } from "sileo";
import { getErrorToastTheme, getSuccessToastTheme } from "../../utils/toast";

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

export const notify = {
	success(options: NotifyOptions): string {
		return sileo.success(
			toSileoOptions({
				...options,
				...getSuccessToastTheme(),
			}),
		);
	},

	error(options: NotifyOptions): string {
		return sileo.error(
			toSileoOptions({
				...options,
				...getErrorToastTheme(),
			}),
		);
	},

	confirmDestructive({
		id,
		title,
		description,
		confirmLabel,
		duration = 5000,
		onConfirm,
	}: ConfirmDestructiveOptions): string {
		return sileo.error(
			toSileoOptions({
				id,
				title,
				description,
				duration,
				...getErrorToastTheme(),
				button: {
					title: confirmLabel,
					onClick: () => {
						sileo.dismiss(id);
						onConfirm();
					},
				},
			}),
		);
	},

	dismiss(id: string): void {
		sileo.dismiss(id);
	},
};
