export type ExerciseCategory = 'upper' | 'lower' | 'full-body' | 'accessory';

export type SetStatus = 'План' | 'Выполнено' | 'Пропущено';

export type Intensity = 'Легкая' | 'Средняя' | 'Тяжелая' | 'Разгрузка' | 'Техника';

export type Wellness = 'Отлично' | 'Нормально' | 'Тяжело' | 'Боль/дискомфорт' | 'Недосып';

export type TrainingDay = 'ВЕРХ' | 'НИЗ' | 'Смешанная';

export interface Exercise {
  id: string;
  name: string;
  category: ExerciseCategory;
  archived: boolean;
}

export interface Workout {
  id: string;
  date: string;
  trainingDay: TrainingDay | string;
  wellness: Wellness | string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface VbtMetrics {
  averageVelocity?: number;
  peakVelocity?: number;
  romCm?: number;
  averagePower?: number;
  peakPower?: number;
  tpvSeconds?: number;
}

export interface WorkoutSet extends VbtMetrics {
  id: string;
  workoutId: string;
  exerciseId: string;
  intensity: Intensity | string;
  sets: number;
  reps: number;
  weightKg: number;
  rpe?: number;
  status: SetStatus;
  notes: string;
  createdAt: string;
}

export interface TrainingData {
  exercises: Exercise[];
  workouts: Workout[];
  sets: WorkoutSet[];
}

export interface SetWithContext {
  exercise: Exercise;
  workout: Workout;
  set: WorkoutSet;
  e1rm: number;
  topSetLabel: string;
}

export interface ExerciseHistoryPoint {
  date: string;
  topWeightKg: number;
  bestE1rm: number;
}

export interface DashboardMetrics {
  completedWorkoutCount: number;
  latestWorkoutDate: string | null;
  topSets: SetWithContext[];
  bestE1rmByExercise: Record<string, number>;
}
