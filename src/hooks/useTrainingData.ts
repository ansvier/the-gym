import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addExercise as addExerciseToDb,
  addWorkout as addWorkoutToDb,
  clearTrainingData,
  ensureSeedData,
  loadTrainingData,
  replaceTrainingData,
  resetToDemoData,
  restoreDefaultExercises,
  type NewExerciseInput,
  type NewWorkoutInput
} from '../db/database';
import type { TrainingData } from '../domain/types';

const emptyData: TrainingData = {
  exercises: [],
  workouts: [],
  sets: []
};

export function useTrainingData() {
  const [data, setData] = useState<TrainingData>(emptyData);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const nextData = await loadTrainingData();
    setData(nextData);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function boot() {
      try {
        setLoading(true);
        await ensureSeedData();
        const nextData = await loadTrainingData();
        if (mounted) {
          setData(nextData);
          setError(null);
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Не удалось загрузить данные');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    boot();

    return () => {
      mounted = false;
    };
  }, []);

  const actions = useMemo(
    () => ({
      async addWorkout(input: NewWorkoutInput) {
        await addWorkoutToDb(input);
        await refresh();
      },
      async addExercise(input: NewExerciseInput) {
        const exercise = await addExerciseToDb(input);
        await refresh();
        return exercise;
      },
      async restoreExercises() {
        await restoreDefaultExercises();
        await refresh();
      },
      async seedDemo() {
        await resetToDemoData();
        await refresh();
      },
      async resetAll() {
        await clearTrainingData();
        await refresh();
      },
      async replaceAll(nextData: TrainingData) {
        await replaceTrainingData(nextData);
        await refresh();
      }
    }),
    [refresh]
  );

  return {
    data,
    loading,
    error,
    ...actions
  };
}
