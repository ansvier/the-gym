import type {
  DashboardMetrics,
  Exercise,
  ExerciseHistoryPoint,
  SetWithContext,
  Workout,
  WorkoutSet
} from './types';

export function calculateE1rm(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) {
    return 0;
  }

  return roundMetric(weightKg * (1 + reps / 30));
}

export function getTopSetByExercise(
  exercises: Exercise[],
  workouts: Workout[],
  sets: WorkoutSet[]
): Record<string, SetWithContext | undefined> {
  const workoutById = new Map(workouts.map((workout) => [workout.id, workout]));
  const result: Record<string, SetWithContext | undefined> = {};

  for (const exercise of exercises.filter((item) => !item.archived)) {
    const exerciseSets = sets
      .filter((set) => set.exerciseId === exercise.id && isCompletedStatus(set.status))
      .filter((set) => workoutById.has(set.workoutId));

    const topSet = exerciseSets.sort(compareSetsForTop)[0];

    if (!topSet) {
      result[exercise.id] = undefined;
      continue;
    }

    const workout = workoutById.get(topSet.workoutId);
    if (!workout) {
      result[exercise.id] = undefined;
      continue;
    }

    result[exercise.id] = {
      exercise,
      workout,
      set: topSet,
      e1rm: calculateE1rm(topSet.weightKg, topSet.reps),
      topSetLabel: formatTopSet(topSet)
    };
  }

  return result;
}

export function getCompletedWorkoutCount(workouts: Workout[], sets: WorkoutSet[]): number {
  const workoutById = new Map(workouts.map((workout) => [workout.id, workout]));
  const completedDates = new Set<string>();

  for (const set of sets) {
    if (!isCompletedStatus(set.status)) {
      continue;
    }

    const workout = workoutById.get(set.workoutId);
    if (workout) {
      completedDates.add(workout.date);
    }
  }

  return completedDates.size;
}

export function getLatestCompletedWorkoutDate(workouts: Workout[], sets: WorkoutSet[]): string | null {
  const workoutById = new Map(workouts.map((workout) => [workout.id, workout]));
  const dates = sets
    .filter((set) => isCompletedStatus(set.status))
    .map((set) => workoutById.get(set.workoutId)?.date)
    .filter((date): date is string => Boolean(date));

  if (dates.length === 0) {
    return null;
  }

  return dates.sort().at(-1) ?? null;
}

export function buildExerciseHistory(
  exerciseId: string,
  workouts: Workout[],
  sets: WorkoutSet[]
): ExerciseHistoryPoint[] {
  const workoutById = new Map(workouts.map((workout) => [workout.id, workout]));
  const grouped = new Map<string, WorkoutSet[]>();

  for (const set of sets) {
    if (set.exerciseId !== exerciseId || !isCompletedStatus(set.status)) {
      continue;
    }

    const workout = workoutById.get(set.workoutId);
    if (!workout) {
      continue;
    }

    const current = grouped.get(workout.date) ?? [];
    current.push(set);
    grouped.set(workout.date, current);
  }

  return [...grouped.entries()]
    .sort(([dateA], [dateB]) => dateA.localeCompare(dateB))
    .map(([date, dateSets]) => ({
      date,
      topWeightKg: Math.max(...dateSets.map((set) => set.weightKg)),
      bestE1rm: Math.max(...dateSets.map((set) => calculateE1rm(set.weightKg, set.reps)))
    }));
}

export function buildDashboardMetrics(
  exercises: Exercise[],
  workouts: Workout[],
  sets: WorkoutSet[]
): DashboardMetrics {
  const topSetsByExercise = getTopSetByExercise(exercises, workouts, sets);
  const topSets = exercises
    .filter((exercise) => !exercise.archived)
    .map((exercise) => topSetsByExercise[exercise.id])
    .filter((item): item is SetWithContext => Boolean(item));

  const bestE1rmByExercise = topSets.reduce<Record<string, number>>((acc, item) => {
    const history = buildExerciseHistory(item.exercise.id, workouts, sets);
    acc[item.exercise.id] = Math.max(...history.map((point) => point.bestE1rm));
    return acc;
  }, {});

  return {
    completedWorkoutCount: getCompletedWorkoutCount(workouts, sets),
    latestWorkoutDate: getLatestCompletedWorkoutDate(workouts, sets),
    topSets,
    bestE1rmByExercise
  };
}

export function formatTopSet(set: WorkoutSet): string {
  const weight = Number.isInteger(set.weightKg) ? set.weightKg.toFixed(0) : set.weightKg.toFixed(1);
  return `${weight} kg x ${set.reps} (${set.sets} sets)`;
}

function isCompletedStatus(status: string): boolean {
  return status === 'Completed' || status === 'Выполнено';
}

function compareSetsForTop(a: WorkoutSet, b: WorkoutSet): number {
  if (b.weightKg !== a.weightKg) {
    return b.weightKg - a.weightKg;
  }

  if (b.reps !== a.reps) {
    return b.reps - a.reps;
  }

  return b.sets - a.sets;
}

function roundMetric(value: number): number {
  return Math.round(value * 10) / 10;
}
