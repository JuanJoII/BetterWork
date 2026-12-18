import { v } from "convex/values";

export const vTaskPriority = v.union(
	v.literal("low"),
	v.literal("medium"),
	v.literal("high"),
);

export const vTaskColumn = v.union(
	v.literal("pendiente"),
	v.literal("en-proceso"),
	v.literal("finalizado"),
);
