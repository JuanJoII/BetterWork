import { useState } from "react";
import {
	CURATED_EMOJIS,
	CURATED_LUCIDE_ICONS,
	formatEmojiIcon,
	formatLucideIcon,
} from "./ProjectIcon";

interface ProjectIconPickerProps {
	selectedIcon: string;
	onChange: (nextIcon: string) => void;
}

export default function ProjectIconPicker({
	selectedIcon,
	onChange,
}: ProjectIconPickerProps) {
	const [iconTab, setIconTab] = useState<"icons" | "emojis">("icons");
	const [customEmoji, setCustomEmoji] = useState("");

	const handleCustomEmojiChange = (val: string) => {
		setCustomEmoji(val);
		const trimmed = val.trim();
		if (trimmed) {
			onChange(formatEmojiIcon(trimmed));
		} else if (selectedIcon.startsWith("emoji:")) {
			onChange("");
		}
	};

	const handleClear = () => {
		onChange("");
		setCustomEmoji("");
	};

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-center justify-between gap-2">
				<div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-slate-100/90 dark:bg-slate-900/60 p-0.5">
					<button
						type="button"
						onClick={() => setIconTab("icons")}
						className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
							iconTab === "icons"
								? "bg-amber-400 text-slate-950 dark:bg-yellow-300"
								: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
						}`}
					>
						Iconos
					</button>
					<button
						type="button"
						onClick={() => setIconTab("emojis")}
						className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold transition cursor-pointer ${
							iconTab === "emojis"
								? "bg-amber-400 text-slate-950 dark:bg-yellow-300"
								: "text-[var(--sea-ink-soft)] hover:text-[var(--sea-ink)]"
						}`}
					>
						Emojis
					</button>
				</div>

				{selectedIcon && (
					<button
						type="button"
						onClick={handleClear}
						className="text-[10px] font-bold text-[var(--sea-ink-soft)] transition hover:text-amber-700 dark:hover:text-yellow-300 cursor-pointer"
					>
						Quitar icono
					</button>
				)}
			</div>

			{iconTab === "icons" ? (
				<div className="grid grid-cols-8 gap-1">
					{CURATED_LUCIDE_ICONS.map(({ key, label, Icon }) => {
						const token = formatLucideIcon(key);
						const isPicked = selectedIcon === token;
						return (
							<button
								key={key}
								type="button"
								onClick={() => {
									setCustomEmoji("");
									onChange(isPicked ? "" : token);
								}}
								aria-label={`Icono ${label}`}
								title={label}
								className={`flex h-7 w-7 items-center justify-center rounded-lg border transition cursor-pointer ${
									isPicked
										? "border-amber-500 bg-amber-400 text-slate-950 dark:border-yellow-400 dark:bg-yellow-300"
										: "border-transparent bg-slate-100 text-slate-600 hover:border-amber-400/50 hover:text-amber-700 dark:bg-slate-900/60 dark:text-slate-300 dark:hover:border-yellow-500/30 dark:hover:text-yellow-200"
								}`}
							>
								<Icon className="h-3.5 w-3.5" />
							</button>
						);
					})}
				</div>
			) : (
				<div className="flex flex-col gap-2">
					<div className="grid grid-cols-8 gap-1">
						{CURATED_EMOJIS.map((emoji) => {
							const token = formatEmojiIcon(emoji);
							const isPicked = selectedIcon === token;
							return (
								<button
									key={emoji}
									type="button"
									onClick={() => {
										setCustomEmoji("");
										onChange(isPicked ? "" : token);
									}}
									aria-label={`Emoji ${emoji}`}
									className={`flex h-7 w-7 items-center justify-center rounded-lg border text-sm transition cursor-pointer ${
										isPicked
											? "border-amber-500 bg-amber-300/35 scale-105 dark:border-yellow-400 dark:bg-yellow-300/20"
											: "border-transparent bg-slate-100 hover:border-amber-400/50 hover:bg-slate-200/70 dark:bg-slate-900/60 dark:hover:border-yellow-500/30 dark:hover:bg-slate-800/80"
									}`}
								>
									{emoji}
								</button>
							);
						})}
					</div>

					<input
						type="text"
						value={customEmoji}
						onChange={(e) => handleCustomEmojiChange(e.target.value)}
						placeholder="O escribe/pega tu propio emoji..."
						aria-label="Emoji personalizado"
						maxLength={8}
						className="w-full rounded-lg border border-[var(--line)] bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-900 placeholder:text-slate-400 focus:border-amber-500/70 dark:bg-slate-900/60 dark:text-yellow-100 dark:placeholder:text-slate-500 dark:focus:border-yellow-400/60 focus:outline-none"
					/>
				</div>
			)}
		</div>
	);
}
