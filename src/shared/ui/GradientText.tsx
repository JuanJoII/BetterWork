import type { CSSProperties, ReactNode } from "react";

interface GradientTextProps {
	children: ReactNode;
	className?: string;
	colors?: string[];
	animationSpeed?: number;
	showBorder?: boolean;
	direction?: "horizontal" | "vertical" | "diagonal";
	pauseOnHover?: boolean;
	yoyo?: boolean;
}

export default function GradientText({
	children,
	className = "",
	colors = ["#5227FF", "#FF9FFC", "#B497CF"],
	animationSpeed = 8,
	showBorder = false,
	direction = "horizontal",
	pauseOnHover = false,
	yoyo = true,
}: GradientTextProps) {
	const gradientAngle =
		direction === "horizontal"
			? "to right"
			: direction === "vertical"
				? "to bottom"
				: "to bottom right";
	const gradientColors = [...colors, colors[0]].join(", ");
	const isVertical = direction === "vertical";

	const gradientStyle: CSSProperties = {
		backgroundImage: `linear-gradient(${gradientAngle}, ${gradientColors})`,
		backgroundSize: isVertical
			? "100% 300%"
			: direction === "horizontal"
				? "300% 100%"
				: "300% 300%",
		backgroundRepeat: "repeat",
		animationName: isVertical ? "gradient-text-y" : "gradient-text-x",
		animationDuration: `${animationSpeed}s`,
		animationTimingFunction: "linear",
		animationIterationCount: "infinite",
		animationDirection: yoyo ? "alternate" : "normal",
	};

	return (
		<div
			className={`gradient-text-root relative mx-auto flex max-w-fit flex-row items-center justify-center rounded-[1.25rem] font-medium transition-shadow duration-500 overflow-hidden cursor-pointer ${showBorder ? "py-1 px-2" : ""} ${pauseOnHover ? "gradient-text-pause-on-hover" : ""} ${className}`}
		>
			{showBorder && (
				<div
					className="gradient-text-animated absolute inset-0 z-0 pointer-events-none rounded-[1.25rem]"
					style={gradientStyle}
				>
					<div
						className="absolute bg-black rounded-[1.25rem] z-[-1]"
						style={{
							width: "calc(100% - 2px)",
							height: "calc(100% - 2px)",
							left: "50%",
							top: "50%",
							transform: "translate(-50%, -50%)",
						}}
					/>
				</div>
			)}
			<div
				className="gradient-text-animated inline-block relative z-2 text-transparent bg-clip-text"
				style={{ ...gradientStyle, WebkitBackgroundClip: "text" }}
			>
				{children}
			</div>
		</div>
	);
}
