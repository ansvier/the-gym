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
          <p className="eyebrow">Exercises</p>
          <h1>{selectedExercise?.name ?? 'Analytics'}</h1>
        </div>
        <select
          aria-label="Exercise selector"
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
          title="Top set"
          tone="green"
          value={topSet ? topSet.topSetLabel : 'No data'}
        />
        <MetricCard
          caption="estimated with the Epley formula"
          icon={Gauge}
          title="Best e1RM"
          tone="yellow"
          value={topSet ? `${formatMetric(topSet.e1rm)} kg` : 'No data'}
        />
        <MetricCard
          caption="when VBT is logged"
          icon={Bolt}
          title="Peak power"
          tone="red"
          value={bestPeakPower > 0 ? `${formatMetric(bestPeakPower, 0)} W` : 'No data'}
        />
        <MetricCard
          caption="average velocity"
          icon={Activity}
          title="Velocity"
          tone="blue"
          value={bestVelocity > 0 ? `${formatMetric(bestVelocity, 2)} m/s` : 'No data'}
        />
      </section>

      <LineMetricChart
        data={history}
        lines={[{ color: '#ed744f', dataKey: 'topWeightKg', label: 'Top weight', unit: 'kg' }]}
        subtitle={selectedExercise?.name}
        title="Top weight line"
      />

      <LineMetricChart
        data={history}
        lines={[{ color: '#f04f65', dataKey: 'bestE1rm', label: 'e1RM', unit: 'kg' }]}
        subtitle="Separate from the real top weight"
        title="e1RM"
      />

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Set history</h2>
            <p>{rows.length} rows</p>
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
