import type { Exercise, TrainingData, Workout, WorkoutSet } from './types';

export const defaultExercises: Exercise[] = [
  { id: 'bench-press', name: 'Bench Press', category: 'upper', archived: false },
  { id: 'squat', name: 'Squat', category: 'lower', archived: false },
  { id: 'deadlift', name: 'Deadlift', category: 'lower', archived: false }
];

const demoWorkouts: Workout[] = [
  createWorkout('workout-2026-06-16', '2026-06-16', 'Upper'),
  createWorkout('workout-2026-06-18', '2026-06-18', 'Lower'),
  createWorkout('workout-2026-06-20', '2026-06-20', 'Upper'),
  createWorkout('workout-2026-06-23', '2026-06-23', 'Lower'),
  createWorkout('workout-2026-06-25', '2026-06-25', 'Upper')
];

const demoSets: WorkoutSet[] = [
  createSet('set-1', 'workout-2026-06-16', 'bench-press', 'Heavy', 3, 2, 105, 9),
  createSet('set-2', 'workout-2026-06-16', 'bench-press', 'Light', 2, 4, 90, 7),
  createSet('set-3', 'workout-2026-06-18', 'squat', 'Heavy', 1, 2, 120, 8),
  createSet('set-4', 'workout-2026-06-18', 'squat', 'Heavy', 3, 2, 125, 9),
  createSet('set-5', 'workout-2026-06-18', 'deadlift', 'Light', 3, 5, 70, 7),
  createSet('set-6', 'workout-2026-06-20', 'bench-press', 'Moderate', 2, 4, 92.5, 8),
  createSet('set-7', 'workout-2026-06-20', 'bench-press', 'Moderate', 2, 4, 95, 8),
  createSet('set-8', 'workout-2026-06-23', 'squat', 'Light', 4, 8, 100, 7),
  createSet('set-9', 'workout-2026-06-23', 'deadlift', 'Moderate', 2, 5, 75, 8),
  createSet('set-10', 'workout-2026-06-25', 'bench-press', 'Heavy', 3, 3, 100, 9.5)
];

export const demoTrainingData: TrainingData = {
  exercises: defaultExercises,
  workouts: demoWorkouts,
  sets: demoSets
};

function createWorkout(id: string, date: string, trainingDay: string): Workout {
  const timestamp = `${date}T09:00:00.000Z`;
  return {
    id,
    date,
    trainingDay,
    wellness: 'Normal',
    notes: '',
    createdAt: timestamp,
    updatedAt: timestamp
  };
}

function createSet(
  id: string,
  workoutId: string,
  exerciseId: string,
  intensity: string,
  sets: number,
  reps: number,
  weightKg: number,
  rpe: number
): WorkoutSet {
  return {
    id,
    workoutId,
    exerciseId,
    intensity,
    sets,
    reps,
    weightKg,
    rpe,
    status: 'Completed',
    notes: '',
    createdAt: new Date().toISOString()
  };
}
