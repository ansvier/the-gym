import Dexie, { type Table } from 'dexie';
import { defaultExercises, demoTrainingData } from '../domain/seed';
import type { Exercise, TrainingData, Workout, WorkoutSet } from '../domain/types';

export interface NewWorkoutInput {
  date: string;
  trainingDay: string;
  wellness: string;
  notes: string;
  sets: Array<{
    exerciseId: string;
    intensity: string;
    sets: number;
    reps: number;
    weightKg: number;
    rpe?: number;
    status: WorkoutSet['status'];
    notes: string;
    averageVelocity?: number;
    peakVelocity?: number;
    romCm?: number;
    averagePower?: number;
    peakPower?: number;
    tpvSeconds?: number;
  }>;
}

export interface NewExerciseInput {
  name: string;
  category: Exercise['category'];
}

class HectoDatabase extends Dexie {
  exercises!: Table<Exercise, string>;
  workouts!: Table<Workout, string>;
  workoutSets!: Table<WorkoutSet, string>;

  constructor() {
    super('hecto-strength');
    this.version(1).stores({
      exercises: 'id, name, category, archived',
      workouts: 'id, date, trainingDay, createdAt',
      workoutSets: 'id, workoutId, exerciseId, status, createdAt'
    });
  }
}

export const db = new HectoDatabase();

let seedPromise: Promise<void> | null = null;

export async function loadTrainingData(): Promise<TrainingData> {
  const [exercises, workouts, sets] = await Promise.all([
    db.exercises.toArray(),
    db.workouts.toArray(),
    db.workoutSets.toArray()
  ]);

  return {
    exercises: exercises.sort((a, b) => a.name.localeCompare(b.name)),
    workouts: workouts.sort((a, b) => a.date.localeCompare(b.date)),
    sets: sets.sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  };
}

export async function ensureSeedData(): Promise<void> {
  if (getInitialized()) {
    return;
  }

  if (seedPromise) {
    return seedPromise;
  }

  seedPromise = db.transaction('rw', db.exercises, db.workouts, db.workoutSets, async () => {
    const exerciseCount = await db.exercises.count();
    const workoutCount = await db.workouts.count();

    if (exerciseCount > 0 || workoutCount > 0) {
      setInitialized();
      return;
    }

    await db.exercises.bulkPut(demoTrainingData.exercises);
    await db.workouts.bulkPut(demoTrainingData.workouts);
    await db.workoutSets.bulkPut(demoTrainingData.sets);
    setInitialized();
  });

  return seedPromise;
}

export async function addWorkout(input: NewWorkoutInput): Promise<void> {
  const now = new Date().toISOString();
  const workoutId = createId('workout');
  const workout: Workout = {
    id: workoutId,
    date: input.date,
    trainingDay: input.trainingDay,
    wellness: input.wellness,
    notes: input.notes,
    createdAt: now,
    updatedAt: now
  };
  const sets: WorkoutSet[] = input.sets.map((set, index) => ({
    id: createId(`set-${index}`),
    workoutId,
    exerciseId: set.exerciseId,
    intensity: set.intensity,
    sets: set.sets,
    reps: set.reps,
    weightKg: set.weightKg,
    rpe: set.rpe,
    status: set.status,
    notes: set.notes,
    averageVelocity: set.averageVelocity,
    peakVelocity: set.peakVelocity,
    romCm: set.romCm,
    averagePower: set.averagePower,
    peakPower: set.peakPower,
    tpvSeconds: set.tpvSeconds,
    createdAt: now
  }));

  await db.transaction('rw', db.workouts, db.workoutSets, async () => {
    await db.workouts.add(workout);
    await db.workoutSets.bulkAdd(sets);
  });
}

export async function addExercise(input: NewExerciseInput): Promise<Exercise> {
  const name = input.name.trim();
  const exercise: Exercise = {
    id: createId(slugify(name) || 'exercise'),
    name,
    category: input.category,
    archived: false
  };

  await db.exercises.add(exercise);
  return exercise;
}

export async function restoreDefaultExercises(): Promise<void> {
  await db.exercises.bulkPut(defaultExercises);
}

export async function replaceTrainingData(data: TrainingData): Promise<void> {
  await db.transaction('rw', db.exercises, db.workouts, db.workoutSets, async () => {
    await db.exercises.clear();
    await db.workouts.clear();
    await db.workoutSets.clear();
    await db.exercises.bulkAdd(data.exercises);
    await db.workouts.bulkAdd(data.workouts);
    await db.workoutSets.bulkAdd(data.sets);
  });
  setInitialized();
}

export async function resetToDemoData(): Promise<void> {
  await replaceTrainingData(demoTrainingData);
}

export async function clearTrainingData(): Promise<void> {
  await db.transaction('rw', db.exercises, db.workouts, db.workoutSets, async () => {
    await db.exercises.clear();
    await db.workouts.clear();
    await db.workoutSets.clear();
  });
  setInitialized();
}

function createId(prefix: string): string {
  if ('crypto' in globalThis && 'randomUUID' in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }

  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');
}

function getInitialized(): boolean {
  return typeof localStorage !== 'undefined' && localStorage.getItem('hecto-strength-initialized') === 'true';
}

function setInitialized(): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('hecto-strength-initialized', 'true');
  }
}
