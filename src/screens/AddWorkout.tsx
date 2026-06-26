import { Plus, Save, Trash2 } from 'lucide-react';
import { FormEvent, useMemo, useState } from 'react';
import type { NewExerciseInput, NewWorkoutInput } from '../db/database';
import type { Exercise, ExerciseCategory, SetStatus } from '../domain/types';

const intensityOptions = ['Легкая', 'Средняя', 'Тяжелая', 'Разгрузка', 'Техника'];
const statusOptions: SetStatus[] = ['Выполнено', 'План', 'Пропущено'];
const trainingDays = ['ВЕРХ', 'НИЗ', 'Смешанная'];
const wellnessOptions = ['Отлично', 'Нормально', 'Тяжело', 'Боль/дискомфорт', 'Недосып'];
const categoryOptions: Array<{ value: ExerciseCategory; label: string }> = [
  { value: 'upper', label: 'Верх' },
  { value: 'lower', label: 'Низ' },
  { value: 'full-body', label: 'Все тело' },
  { value: 'accessory', label: 'Аксессуар' }
];

interface SetDraft {
  id: string;
  exerciseId: string;
  intensity: string;
  sets: string;
  reps: string;
  weightKg: string;
  rpe: string;
  status: SetStatus;
  notes: string;
  averageVelocity: string;
  peakVelocity: string;
  averagePower: string;
  peakPower: string;
}

interface AddWorkoutProps {
  exercises: Exercise[];
  addWorkout: (input: NewWorkoutInput) => Promise<void>;
  addExercise: (input: NewExerciseInput) => Promise<Exercise>;
  onSaved: () => void;
}

export function AddWorkout({ exercises, addWorkout, addExercise, onSaved }: AddWorkoutProps) {
  const defaultExerciseId = exercises[0]?.id ?? '';
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [trainingDay, setTrainingDay] = useState(trainingDays[0]);
  const [wellness, setWellness] = useState(wellnessOptions[1]);
  const [notes, setNotes] = useState('');
  const [rows, setRows] = useState<SetDraft[]>([createSetDraft(defaultExerciseId)]);
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseCategory, setNewExerciseCategory] = useState<ExerciseCategory>('upper');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const canSubmit = useMemo(
    () =>
      Boolean(date) &&
      rows.some(
        (row) =>
          row.exerciseId &&
          numberFromInput(row.sets) > 0 &&
          numberFromInput(row.reps) > 0 &&
          numberFromInput(row.weightKg) > 0
      ),
    [date, rows]
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!canSubmit) {
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const validRows = rows.filter(
        (row) =>
          row.exerciseId &&
          numberFromInput(row.sets) > 0 &&
          numberFromInput(row.reps) > 0 &&
          numberFromInput(row.weightKg) > 0
      );

      await addWorkout({
        date,
        trainingDay,
        wellness,
        notes,
        sets: validRows.map((row) => ({
          exerciseId: row.exerciseId,
          intensity: row.intensity,
          sets: numberFromInput(row.sets),
          reps: numberFromInput(row.reps),
          weightKg: numberFromInput(row.weightKg),
          rpe: optionalNumber(row.rpe),
          status: row.status,
          notes: row.notes,
          averageVelocity: optionalNumber(row.averageVelocity),
          peakVelocity: optionalNumber(row.peakVelocity),
          averagePower: optionalNumber(row.averagePower),
          peakPower: optionalNumber(row.peakPower)
        }))
      });
      setRows([createSetDraft(exercises[0]?.id ?? '')]);
      setNotes('');
      setMessage('Тренировка сохранена.');
      onSaved();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось сохранить тренировку.');
    } finally {
      setSaving(false);
    }
  }

  async function handleAddExercise() {
    const name = newExerciseName.trim();
    if (!name) {
      return;
    }

    const created = await addExercise({ name, category: newExerciseCategory });
    setRows((currentRows) =>
      currentRows.map((row, index) => (index === 0 && !row.exerciseId ? { ...row, exerciseId: created.id } : row))
    );
    setNewExerciseName('');
  }

  function updateRow(id: string, patch: Partial<SetDraft>) {
    setRows((currentRows) => currentRows.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  }

  function removeRow(id: string) {
    setRows((currentRows) =>
      currentRows.length === 1 ? currentRows : currentRows.filter((row) => row.id !== id)
    );
  }

  return (
    <form className="screen-stack" onSubmit={handleSubmit}>
      <section className="top-bar">
        <div>
          <p className="eyebrow">Новая запись</p>
          <h1>Тренировка</h1>
        </div>
        <button className="primary-button" disabled={!canSubmit || saving} type="submit">
          <Save size={18} />
          <span>{saving ? 'Сохраняю' : 'Сохранить'}</span>
        </button>
      </section>

      <section className="form-panel">
        <div className="form-grid">
          <label>
            Дата
            <input onChange={(event) => setDate(event.target.value)} type="date" value={date} />
          </label>
          <label>
            День
            <select onChange={(event) => setTrainingDay(event.target.value)} value={trainingDay}>
              {trainingDays.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label>
            Самочувствие
            <select onChange={(event) => setWellness(event.target.value)} value={wellness}>
              {wellnessOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>
          </label>
          <label className="span-2">
            Комментарий
            <input onChange={(event) => setNotes(event.target.value)} placeholder="Без комментария" value={notes} />
          </label>
        </div>
      </section>

      <section className="form-panel">
        <div className="section-heading">
          <div>
            <h2>Упражнения</h2>
            <p>Каждая строка может быть легкой, средней или тяжелой внутри одной тренировки.</p>
          </div>
          <button
            className="ghost-button"
            onClick={() => setRows((currentRows) => [...currentRows, createSetDraft(exercises[0]?.id ?? '')])}
            type="button"
          >
            <Plus size={17} />
            <span>Строка</span>
          </button>
        </div>

        <div className="inline-create">
          <input
            onChange={(event) => setNewExerciseName(event.target.value)}
            placeholder="Новое упражнение"
            value={newExerciseName}
          />
          <select
            onChange={(event) => setNewExerciseCategory(event.target.value as ExerciseCategory)}
            value={newExerciseCategory}
          >
            {categoryOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button className="ghost-button" onClick={handleAddExercise} type="button">
            <Plus size={17} />
            <span>Добавить</span>
          </button>
        </div>

        <div className="set-editor-list">
          {rows.map((row, index) => (
            <article className="set-editor" key={row.id}>
              <div className="set-editor__header">
                <strong>Строка {index + 1}</strong>
                <button
                  aria-label="Удалить строку"
                  className="icon-button"
                  onClick={() => removeRow(row.id)}
                  title="Удалить строку"
                  type="button"
                >
                  <Trash2 size={17} />
                </button>
              </div>
              <div className="form-grid form-grid--compact">
                <label className="span-2">
                  Упражнение
                  <select onChange={(event) => updateRow(row.id, { exerciseId: event.target.value })} value={row.exerciseId}>
                    {exercises.length === 0 ? <option value="">Сначала добавь упражнение</option> : null}
                    {exercises.map((exercise) => (
                      <option key={exercise.id} value={exercise.id}>
                        {exercise.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Интенсивность
                  <select onChange={(event) => updateRow(row.id, { intensity: event.target.value })} value={row.intensity}>
                    {intensityOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Подходы
                  <input
                    inputMode="decimal"
                    onChange={(event) => updateRow(row.id, { sets: event.target.value })}
                    value={row.sets}
                  />
                </label>
                <label>
                  Повторы
                  <input
                    inputMode="decimal"
                    onChange={(event) => updateRow(row.id, { reps: event.target.value })}
                    value={row.reps}
                  />
                </label>
                <label>
                  Вес кг
                  <input
                    inputMode="decimal"
                    onChange={(event) => updateRow(row.id, { weightKg: event.target.value })}
                    value={row.weightKg}
                  />
                </label>
                <label>
                  RPE
                  <input
                    inputMode="decimal"
                    onChange={(event) => updateRow(row.id, { rpe: event.target.value })}
                    placeholder="8"
                    value={row.rpe}
                  />
                </label>
                <label>
                  Статус
                  <select onChange={(event) => updateRow(row.id, { status: event.target.value as SetStatus })} value={row.status}>
                    {statusOptions.map((option) => (
                      <option key={option}>{option}</option>
                    ))}
                  </select>
                </label>
                <label className="span-2">
                  Комментарий
                  <input onChange={(event) => updateRow(row.id, { notes: event.target.value })} value={row.notes} />
                </label>
              </div>
              <details className="advanced-fields">
                <summary>Скорость / мощность</summary>
                <div className="form-grid form-grid--compact">
                  <label>
                    Avg м/с
                    <input
                      inputMode="decimal"
                      onChange={(event) => updateRow(row.id, { averageVelocity: event.target.value })}
                      value={row.averageVelocity}
                    />
                  </label>
                  <label>
                    Peak м/с
                    <input
                      inputMode="decimal"
                      onChange={(event) => updateRow(row.id, { peakVelocity: event.target.value })}
                      value={row.peakVelocity}
                    />
                  </label>
                  <label>
                    Avg W
                    <input
                      inputMode="decimal"
                      onChange={(event) => updateRow(row.id, { averagePower: event.target.value })}
                      value={row.averagePower}
                    />
                  </label>
                  <label>
                    Peak W
                    <input
                      inputMode="decimal"
                      onChange={(event) => updateRow(row.id, { peakPower: event.target.value })}
                      value={row.peakPower}
                    />
                  </label>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>

      {message ? <p className="toast-message">{message}</p> : null}
    </form>
  );
}

function createSetDraft(exerciseId: string): SetDraft {
  return {
    id: crypto.randomUUID(),
    exerciseId,
    intensity: 'Средняя',
    sets: '3',
    reps: '5',
    weightKg: '',
    rpe: '',
    status: 'Выполнено',
    notes: '',
    averageVelocity: '',
    peakVelocity: '',
    averagePower: '',
    peakPower: ''
  };
}

function numberFromInput(value: string): number {
  return Number(value.replace(',', '.')) || 0;
}

function optionalNumber(value: string): number | undefined {
  const parsed = numberFromInput(value);
  return value.trim() === '' ? undefined : parsed;
}

