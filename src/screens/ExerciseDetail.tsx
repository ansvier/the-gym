import { Activity, Bolt, Gauge, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LineMetricChart } from '../components/LineMetricChart';
import { MetricCard } from '../components/MetricCard';
import { formatDateLong, formatDateShort, formatKg, formatMetric } from '../domain/format';
import { buildExerciseHistory, calculateE1rm, getTopSetByExercise } from '../domain/metrics';
import type { TrainingData } from '../domain/types';

interface ExerciseDetailProps {
  data: TrainingData;
}

export function ExerciseDetail({ data }: ExerciseDetailProps) {
  const exercises = useMemo(() => data.exercises.filter((exercise) => !exercise.archived), [data.exercises]);
  const [exerciseId, setExerciseId] = useState(exercises[0]?.id ?? '');

  useEffect(() => {
    if (!exercises.some((exercise) => exercise.id === exerciseId)) {
      setExerciseId(exercises[0]?.id ?? '');
    }
  }, [exerciseId, exercises]);

  const selectedExercise = exercises.find((exercise) => exercise.id === exerciseId);
  const topSet = getTopSetByExercise(data.exercises, data.workouts, data.sets)[exerciseId];
  const workoutById = useMemo(() => new Map(data.workouts.map((workout) => [workout.id, workout])), [data.workouts]);
  const rows = data.sets
    .filter((set) => set.exerciseId === exerciseId)
    .map((set) => ({ set, workout: workoutById.get(set.workoutId) }))
    .filter((item): item is { set: typeof item.set; workout: NonNullable<typeof item.workout> } => Boolean(item.workout))
    .sort((a, b) => b.workout.date.localeCompare(a.workout.date));
  const history = buildExerciseHistory(exerciseId, data.workouts, data.sets).map((point) => ({
    ...point,
    dateLabel: formatDateShort(point.date)
  }));
  const bestPeakPower = Math.max(0, ...rows.map((row) => row.set.peakPower ?? 0));
  const bestVelocity = Math.max(0, ...rows.map((row) => row.set.averageVelocity ?? 0));

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">Упражнения</p>
          <h1>{selectedExercise?.name ?? 'Аналитика'}</h1>
        </div>
        <select
          aria-label="Выбор упражнения"
          className="select-control"
          onChange={(event) => setExerciseId(event.target.value)}
          value={exerciseId}
        >
          {exercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
      </section>

      <section className="metrics-grid">
        <MetricCard
          caption={topSet ? formatDateLong(topSet.workout.date) : selectedExercise?.name}
          icon={Trophy}
          title="Топ подход"
          tone="green"
          value={topSet ? topSet.topSetLabel : 'Нет данных'}
        />
        <MetricCard
          caption="оценка по формуле Epley"
          icon={Gauge}
          title="Лучший e1RM"
          tone="yellow"
          value={topSet ? `${formatMetric(topSet.e1rm)} кг` : 'Нет данных'}
        />
        <MetricCard
          caption="если вводишь VBT"
          icon={Bolt}
          title="Peak power"
          tone="red"
          value={bestPeakPower > 0 ? `${formatMetric(bestPeakPower, 0)} W` : 'Нет данных'}
        />
        <MetricCard
          caption="средняя скорость"
          icon={Activity}
          title="Velocity"
          tone="blue"
          value={bestVelocity > 0 ? `${formatMetric(bestVelocity, 2)} м/с` : 'Нет данных'}
        />
      </section>

      <LineMetricChart
        data={history}
        lines={[{ color: '#46c7ee', dataKey: 'topWeightKg', label: 'Top weight', unit: 'кг' }]}
        subtitle={selectedExercise?.name}
        title="Топ веса линией"
      />

      <LineMetricChart
        data={history}
        lines={[{ color: '#f2c14e', dataKey: 'bestE1rm', label: 'e1RM', unit: 'кг' }]}
        subtitle="Отдельно от реального топ-веса"
        title="e1RM"
      />

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>История подходов</h2>
            <p>{rows.length} строк</p>
          </div>
        </div>
        <div className="set-table">
          {rows.map(({ set, workout }) => (
            <div className="set-row" key={set.id}>
              <div>
                <strong>{formatDateLong(workout.date)}</strong>
                <span>
                  {workout.trainingDay} · {set.intensity}
                </span>
              </div>
              <div>
                <strong>
                  {set.sets} x {set.reps} @ {formatKg(set.weightKg)}
                </strong>
                <span>
                  e1RM {formatKg(calculateE1rm(set.weightKg, set.reps))}
                  {set.rpe ? ` · RPE ${set.rpe}` : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

