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
  const latestDate = metrics.latestWorkoutDate ? formatDateLong(metrics.latestWorkoutDate) : 'Пока пусто';

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">Hecto Strength</p>
          <h1>Метрики</h1>
        </div>
        <select
          aria-label="Упражнение для графиков"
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
          title="Тренировки"
          tone="blue"
          value={String(metrics.completedWorkoutCount)}
        />
        <MetricCard
          caption={selectedTopSet ? formatDateLong(selectedTopSet.workout.date) : selectedExercise?.name}
          icon={Trophy}
          title="Топ подход"
          tone="green"
          value={selectedTopSet ? formatTopSet(selectedTopSet.set) : 'Нет данных'}
        />
        <MetricCard
          caption={selectedExercise?.name}
          icon={Gauge}
          title="Лучший e1RM"
          tone="yellow"
          value={
            selectedTopSet
              ? `${formatMetric(metrics.bestE1rmByExercise[selectedExerciseId] ?? selectedTopSet.e1rm)} кг`
              : 'Нет данных'
          }
        />
        <MetricCard
          caption="самый тяжелый вес за тренировку"
          icon={Activity}
          title="Top weight"
          tone="red"
          value={history.length > 0 ? formatKg(Math.max(...history.map((point) => point.topWeightKg))) : 'Нет данных'}
        />
      </section>

      <LineMetricChart
        data={history}
        emptyText="Добавь выполненные подходы, и здесь появится линия топ-весов."
        lines={[{ color: '#46c7ee', dataKey: 'topWeightKg', label: 'Top weight', unit: 'кг' }]}
        subtitle={selectedExercise?.name}
        title="Топ веса по тренировкам"
      />

      <LineMetricChart
        data={history}
        lines={[{ color: '#f2c14e', dataKey: 'bestE1rm', label: 'e1RM', unit: 'кг' }]}
        subtitle="Оценка силы по лучшему подходу дня"
        title="e1RM динамика"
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
          <h2>Пики по упражнениям</h2>
          <p>Лучший реальный подход, а не суммарный тоннаж.</p>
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
              <strong>{item ? item.topSetLabel : 'Нет подходов'}</strong>
              <small>{item ? `${formatMetric(item.e1rm)} кг e1RM · ${formatDateShort(item.workout.date)}` : '—'}</small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

