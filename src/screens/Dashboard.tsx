import { Activity, CalendarCheck, Gauge, Trophy } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { LineMetricChart } from '../components/LineMetricChart';
import { MetricCard } from '../components/MetricCard';
import { buildDashboardMetrics, buildExerciseHistory, formatTopSet } from '../domain/metrics';
import { formatDateLong, formatDateShort, formatKg, formatMetric } from '../domain/format';
import type { Exercise, TrainingData } from '../domain/types';

interface DashboardProps {
  data: TrainingData;
}

export function Dashboard({ data }: DashboardProps) {
  const activeExercises = useMemo(
    () => data.exercises.filter((exercise) => !exercise.archived),
    [data.exercises]
  );
  const [selectedExerciseId, setSelectedExerciseId] = useState(activeExercises[0]?.id ?? '');

  useEffect(() => {
    if (!activeExercises.some((exercise) => exercise.id === selectedExerciseId)) {
      setSelectedExerciseId(activeExercises[0]?.id ?? '');
    }
  }, [activeExercises, selectedExerciseId]);

  const metrics = useMemo(
    () => buildDashboardMetrics(data.exercises, data.workouts, data.sets),
    [data.exercises, data.sets, data.workouts]
  );
  const selectedExercise = activeExercises.find((exercise) => exercise.id === selectedExerciseId);
  const selectedTopSet = metrics.topSets.find((item) => item.exercise.id === selectedExerciseId);
  const history = useMemo(
    () =>
      selectedExerciseId
        ? buildExerciseHistory(selectedExerciseId, data.workouts, data.sets).map((point) => ({
            ...point,
            dateLabel: formatDateShort(point.date)
          }))
        : [],
    [data.sets, data.workouts, selectedExerciseId]
  );
  const latestDate = metrics.latestWorkoutDate ? formatDateLong(metrics.latestWorkoutDate) : 'No workouts yet';

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">THE GYM</p>
          <h1>Metrics</h1>
        </div>
        <select
          aria-label="Exercise for charts"
          className="select-control"
          onChange={(event) => setSelectedExerciseId(event.target.value)}
          value={selectedExerciseId}
        >
          {activeExercises.map((exercise) => (
            <option key={exercise.id} value={exercise.id}>
              {exercise.name}
            </option>
          ))}
        </select>
      </section>

      <section className="metrics-grid">
        <MetricCard
          caption={latestDate}
          icon={CalendarCheck}
          title="Workouts"
          tone="blue"
          value={String(metrics.completedWorkoutCount)}
        />
        <MetricCard
          caption={selectedTopSet ? formatDateLong(selectedTopSet.workout.date) : selectedExercise?.name}
          icon={Trophy}
          title="Top set"
          tone="green"
          value={selectedTopSet ? formatTopSet(selectedTopSet.set) : 'No data'}
        />
        <MetricCard
          caption={selectedExercise?.name}
          icon={Gauge}
          title="Best e1RM"
          tone="yellow"
          value={
            selectedTopSet
              ? `${formatMetric(metrics.bestE1rmByExercise[selectedExerciseId] ?? selectedTopSet.e1rm)} kg`
              : 'No data'
          }
        />
        <MetricCard
          caption="heaviest weight in a workout"
          icon={Activity}
          title="Top weight"
          tone="red"
          value={history.length > 0 ? formatKg(Math.max(...history.map((point) => point.topWeightKg))) : 'No data'}
        />
      </section>

      <LineMetricChart
        data={history}
        emptyText="Add completed sets to build the top weight line."
        lines={[{ color: '#ed744f', dataKey: 'topWeightKg', label: 'Top weight', unit: 'kg' }]}
        subtitle={selectedExercise?.name}
        title="Top weights by workout"
      />

      <LineMetricChart
        data={history}
        lines={[{ color: '#f04f65', dataKey: 'bestE1rm', label: 'e1RM', unit: 'kg' }]}
        subtitle="Strength estimate from the best set of the day"
        title="e1RM trend"
      />

      <TopSetsList
        activeExerciseId={selectedExerciseId}
        exercises={activeExercises}
        onSelect={setSelectedExerciseId}
        topSets={metrics.topSets}
      />
    </div>
  );
}

interface TopSetsListProps {
  activeExerciseId: string;
  exercises: Exercise[];
  topSets: ReturnType<typeof buildDashboardMetrics>['topSets'];
  onSelect: (exerciseId: string) => void;
}

function TopSetsList({ activeExerciseId, exercises, topSets, onSelect }: TopSetsListProps) {
  return (
    <section className="content-section">
      <div className="section-heading">
        <div>
          <h2>Exercise peaks</h2>
          <p>Your best real set, not total volume.</p>
        </div>
      </div>
      <div className="top-set-grid">
        {exercises.map((exercise) => {
          const item = topSets.find((topSet) => topSet.exercise.id === exercise.id);
          const isActive = exercise.id === activeExerciseId;

          return (
            <button
              className={`top-set-card ${isActive ? 'top-set-card--active' : ''}`}
              key={exercise.id}
              onClick={() => onSelect(exercise.id)}
              type="button"
            >
              <span>{exercise.name}</span>
              <strong>{item ? item.topSetLabel : 'No sets yet'}</strong>
              <small>{item ? `${formatMetric(item.e1rm)} kg e1RM · ${formatDateShort(item.workout.date)}` : '—'}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}
