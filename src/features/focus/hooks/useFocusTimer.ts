import { useCallback, useEffect, useRef, useState } from "react";
import { useLocalStorageState } from "#/shared/hooks";
import { STORAGE_KEYS } from "#/shared/lib/storageKeys";
import type { FocusClockMode } from "../formatFocusTime";

interface UseFocusTimerOptions {
	defaultDurationMinutes?: number;
	onSessionComplete: (focusedSeconds: number) => void;
}

export function useFocusTimer({
	defaultDurationMinutes = 25,
	onSessionComplete,
}: UseFocusTimerOptions) {
	const [clockMode, setClockMode] = useLocalStorageState<FocusClockMode>(
		STORAGE_KEYS.FOCUS_MODE,
		"timer",
		{
			deserialize: (raw) =>
				raw === "timer" || raw === "stopwatch" ? raw : "timer",
		},
	);

	const [timerDuration, setTimerDuration] = useState<number>(
		defaultDurationMinutes,
	);
	const [secondsRemaining, setSecondsRemaining] = useState<number>(
		defaultDurationMinutes * 60,
	);
	const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
	const [timerRunning, setTimerRunning] = useState<boolean>(false);
	const [completedSessions, setCompletedSessions] = useState<number>(0);
	const [totalFocusedSeconds, setTotalFocusedSeconds] = useState<number>(0);

	const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
	const onCompleteRef = useRef(onSessionComplete);
	onCompleteRef.current = onSessionComplete;
	const secondsRemainingRef = useRef(secondsRemaining);
	secondsRemainingRef.current = secondsRemaining;
	const elapsedSecondsRef = useRef(elapsedSeconds);
	elapsedSecondsRef.current = elapsedSeconds;

	const completeActiveSession = useCallback(
		(focusedSecondsForSession: number) => {
			setTimerRunning(false);
			setCompletedSessions((c) => c + 1);
			if (focusedSecondsForSession > 0) {
				setTotalFocusedSeconds((prev) => prev + focusedSecondsForSession);
			}
			setSecondsRemaining(timerDuration * 60);
			setElapsedSeconds(0);
			onCompleteRef.current(focusedSecondsForSession);
		},
		[timerDuration],
	);

	// Clock interval tick (countdown for timer, count-up for stopwatch)
	useEffect(() => {
		if (!timerRunning) {
			if (timerRef.current) {
				clearInterval(timerRef.current);
				timerRef.current = null;
			}
			return;
		}

		timerRef.current = setInterval(() => {
			if (clockMode === "timer") {
				setSecondsRemaining((prev) => Math.max(0, prev - 1));
			} else {
				setElapsedSeconds((prev) => prev + 1);
			}
		}, 1000);

		return () => {
			if (timerRef.current) {
				clearInterval(timerRef.current);
				timerRef.current = null;
			}
		};
	}, [timerRunning, clockMode]);

	// Auto-complete when countdown reaches 0
	useEffect(() => {
		if (clockMode === "timer" && timerRunning && secondsRemaining === 0) {
			completeActiveSession(timerDuration * 60);
		}
	}, [
		clockMode,
		timerRunning,
		secondsRemaining,
		timerDuration,
		completeActiveSession,
	]);

	const changeClockMode = useCallback(
		(nextMode: FocusClockMode) => {
			if (nextMode === clockMode || timerRunning) return;
			setTimerRunning(false);
			setClockMode(nextMode);
			setSecondsRemaining(timerDuration * 60);
			setElapsedSeconds(0);
		},
		[clockMode, timerRunning, setClockMode, timerDuration],
	);

	const changeDuration = useCallback(
		(minutes: number) => {
			if (timerRunning) return;
			const clampedMinutes = Math.max(1, Math.min(180, Math.round(minutes)));
			setTimerDuration(clampedMinutes);
			setSecondsRemaining(clampedMinutes * 60);
			setTimerRunning(false);
		},
		[timerRunning],
	);

	const toggleRunning = useCallback(() => {
		setTimerRunning((prev) => !prev);
	}, []);

	const stopRunning = useCallback(() => {
		setTimerRunning(false);
	}, []);

	const resetClock = useCallback(() => {
		setTimerRunning(false);
		if (clockMode === "stopwatch") {
			setElapsedSeconds(0);
		} else {
			setSecondsRemaining(timerDuration * 60);
		}
	}, [clockMode, timerDuration]);

	const resetForTaskSwitch = useCallback(() => {
		setTimerRunning(false);
		setSecondsRemaining(timerDuration * 60);
		setElapsedSeconds(0);
	}, [timerDuration]);

	const finishSession = useCallback(() => {
		if (clockMode === "stopwatch") {
			if (elapsedSecondsRef.current <= 0) return;
			completeActiveSession(elapsedSecondsRef.current);
			return;
		}
		const elapsedInTimer = Math.max(
			0,
			timerDuration * 60 - secondsRemainingRef.current,
		);
		completeActiveSession(
			elapsedInTimer > 0 ? elapsedInTimer : timerDuration * 60,
		);
	}, [clockMode, timerDuration, completeActiveSession]);

	return {
		clockMode,
		timerDuration,
		secondsRemaining,
		elapsedSeconds,
		timerRunning,
		completedSessions,
		totalFocusedSeconds,
		changeClockMode,
		changeDuration,
		toggleRunning,
		stopRunning,
		resetClock,
		resetForTaskSwitch,
		finishSession,
	};
}
