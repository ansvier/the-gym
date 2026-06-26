import { CalendarDays, Dumbbell, StickyNote } from 'lucide-react';
import { useMemo } from 'react';
import { formatDateLong, formatDateShort, formatKg } from '../domain/format';
import { calculateE1rm } from '../domain/metrics';
import type { TrainingData, WorkoutSet } from '../domain/types';

interface TrainingLogProps {
  data: TrainingData;
}

export function TrainingLog({ data }: TrainingLogProps) {
  const exerciseById = useMemo(
    () => new Map(data.exercises.map((exercise) => [exercise.id, exercise])),
    [data.exercises]
  );
  const setsByWorkout = useMemo(() => {
    const grouped = new Map<string, WorkoutSet[]>();
    data.sets.forEach((set) => {
      grouped.set(set.workoutId, [...(grouped.get(set.workoutId) ?? []), set]);
    });
    return grouped;
  }, [data.sets]);
  const workouts = [...data.workouts].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">Log</p>
          <h1>Workouts</h1>
        </div>
        <div className="pill">
          <CalendarDays size={16} />
          <span>{workouts.length}</span>
        </div>
      </section>

      {workouts.length === 0 ? (
        <div className="empty-state">No saved workouts yet.</div>
      ) : (
        <section className="workout-list">
          {workouts.map((workout) => {
            const workoutSets = setsByWorkout.get(workout.id) ?? [];
            const completedSets = workoutSets.filter((set) =>
              ['Completed', 'Выполнено'].includes(String(set.status))
            );
            const topSet = [...completedSets].sort((a, b) => b.weightKg - a.weightKg || b.reps - a.reps)[0];

            return (
              <article className="workout-item" key={workout.id}>
                <header className="workout-item__header">
                  <div>
                    <time dateTime={workout.date}>{formatDateLong(workout.date)}</time>
                    <h2>{workout.trainingDay}</h2>
                  </div>
                  <div className="workout-item__summary">
                    <span>{workoutSets.length} rows</span>
                    <strong>{topSet ? formatKg(topSet.weightKg) : '—'}</strong>
                  </div>
                </header>
                <div className="workout-meta">
                  <span>
                    <Dumbbell size={15} />
                    {workout.wellness}
                  </span>
                  {workout.notes ? (
                    <span>
                      <StickyNote size={15} />
                      {workout.notes}
                    </span>
                  ) : null}
                </div>
                <div className="set-table">
                  {workoutSets.map((set) => (
                    <div className="set-row" key={set.id}>
                      <div>
                        <strong>{exerciseById.get(set.exerciseId)?.name ?? 'Exercise'}</strong>
                        <span>
                          {set.intensity} · {set.status}
                        </span>
                      </div>
                      <div>
                        <strong>
                          {set.sets} x {set.reps} @ {formatKg(set.weightKg)}
                        </strong>
                        <span>e1RM {formatKg(calculateE1rm(set.weightKg, set.reps))}</span>
                      </div>
                    </div>
                  ))}
                </div>
                <small className="date-stamp">{formatDateShort(workout.date)}</small>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
