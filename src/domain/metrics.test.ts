import { describe, expect, it } from 'vitest';
import {
  buildDashboardMetrics,
  buildExerciseHistory,
  calculateE1rm,
  getCompletedWorkoutCount,
  getTopSetByExercise
} from './metrics';
import type { Exercise, Workout, WorkoutSet } from './types';

const exercises: Exercise[] = [
  { id: 'bench', name: 'Жим лёжа', category: 'upper', archived: false },
  { id: 'squat', name: 'Присед', category: 'lower', archived: false }
];

const workouts: Workout[] = [
  {
    id: 'w1',
    date: '2026-06-16',
    trainingDay: 'ВЕРХ',
    wellness: 'Нормально',
    notes: '',
    createdAt: '2026-06-16T09:00:00.000Z',
    updatedAt: '2026-06-16T09:00:00.000Z'
  },
  {
    id: 'w2',
    date: '2026-06-18',
    trainingDay: 'НИЗ',
    wellness: 'Нормально',
    notes: '',
    createdAt: '2026-06-18T09:00:00.000Z',
    updatedAt: '2026-06-18T09:00:00.000Z'
  }
];

const sets: WorkoutSet[] = [
  {
    id: 's1',
    workoutId: 'w1',
    exerciseId: 'bench',
    intensity: 'Тяжелая',
    sets: 3,
    reps: 2,
    weightKg: 105,
    rpe: 9,
    status: 'Выполнено',
    notes: '',
    createdAt: '2026-06-16T09:10:00.000Z'
  },
  {
    id: 's2',
    workoutId: 'w1',
    exerciseId: 'bench',
    intensity: 'Легкая',
    sets: 2,
    reps: 4,
    weightKg: 90,
    rpe: 7,
    status: 'Выполнено',
    notes: '',
    createdAt: '2026-06-16T09:20:00.000Z'
  },
  {
    id: 's3',
    workoutId: 'w2',
    exerciseId: 'squat',
    intensity: 'Тяжелая',
    sets: 1,
    reps: 2,
    weightKg: 120,
    rpe: 8,
    status: 'Выполнено',
    notes: '',
    createdAt: '2026-06-18T09:10:00.000Z'
  },
  {
    id: 's4',
    workoutId: 'w2',
    exerciseId: 'squat',
    intensity: 'Тяжелая',
    sets: 3,
    reps: 2,
    weightKg: 125,
    rpe: 9,
    status: 'Выполнено',
    notes: '',
    createdAt: '2026-06-18T09:20:00.000Z'
  },
  {
    id: 's5',
    workoutId: 'w2',
    exerciseId: 'bench',
    intensity: 'Средняя',
    sets: 2,
    reps: 5,
    weightKg: 105,
    rpe: 8,
    status: 'Выполнено',
    notes: 'Same weight, more reps should win tie',
    createdAt: '2026-06-18T09:40:00.000Z'
  },
  {
    id: 's6',
    workoutId: 'w2',
    exerciseId: 'bench',
    intensity: 'Средняя',
    sets: 2,
    reps: 3,
    weightKg: 110,
    rpe: 8,
    status: 'План',
    notes: 'Planned rows are excluded',
    createdAt: '2026-06-18T09:45:00.000Z'
  }
];

describe('strength metrics', () => {
  it('calculates e1RM using the Epley formula from the spreadsheet', () => {
    expect(calculateE1rm(100, 3)).toBe(110);
  });

  it('chooses the top completed set by weight and then reps', () => {
    const topSets = getTopSetByExercise(exercises, workouts, sets);

    expect(topSets.bench?.set.weightKg).toBe(105);
    expect(topSets.bench?.set.reps).toBe(5);
    expect(topSets.bench?.workout.date).toBe('2026-06-18');
    expect(topSets.squat?.set.weightKg).toBe(125);
  });

  it('counts completed workouts by unique date instead of set rows', () => {
    expect(getCompletedWorkoutCount(workouts, sets)).toBe(2);
  });

  it('builds top-weight and e1RM history by exercise and workout date', () => {
    const history = buildExerciseHistory('bench', workouts, sets);

    expect(history).toEqual([
      { date: '2026-06-16', topWeightKg: 105, bestE1rm: 112 },
      { date: '2026-06-18', topWeightKg: 105, bestE1rm: 122.5 }
    ]);
  });

  it('builds dashboard metrics for all visible exercises', () => {
    const dashboard = buildDashboardMetrics(exercises, workouts, sets);

    expect(dashboard.completedWorkoutCount).toBe(2);
    expect(dashboard.latestWorkoutDate).toBe('2026-06-18');
    expect(dashboard.topSets.map((item) => item.exercise.name)).toEqual(['Жим лёжа', 'Присед']);
    expect(dashboard.topSets[0].topSetLabel).toBe('105 кг x 5 (2 подх.)');
    expect(dashboard.bestE1rmByExercise.bench).toBe(122.5);
  });
});
