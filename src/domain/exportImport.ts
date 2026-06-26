import type { Exercise, SetStatus, TrainingData, Workout, WorkoutSet } from './types';

const CSV_HEADERS = [
  'workout_date',
  'training_day',
  'wellness',
  'workout_notes',
  'exercise',
  'intensity',
  'sets',
  'reps',
  'weight_kg',
  'rpe',
  'status',
  'set_notes',
  'average_velocity',
  'peak_velocity',
  'rom_cm',
  'average_power',
  'peak_power',
  'tpv_seconds'
] as const;

const SHEET_HEADERS = [
  'Дата',
  'Неделя',
  'День',
  'Упражнение',
  'Интенсивность',
  'Подходы',
  'Повторы',
  'Вес кг',
  'Объем кг',
  'RPE',
  'Статус',
  'Самочувствие',
  'Комментарий',
  'e1RM',
  'Месяц'
] as const;

type CsvRow = Record<(typeof CSV_HEADERS)[number], string>;

export function serializeBackup(data: TrainingData): string {
  return JSON.stringify(
    {
      version: 1,
      exportedAt: new Date().toISOString(),
      data
    },
    null,
    2
  );
}

export function parseBackup(raw: string): TrainingData {
  const parsed: unknown = JSON.parse(raw);
  const data = isRecord(parsed) && 'data' in parsed ? parsed.data : parsed;

  if (
    !isRecord(data) ||
    !Array.isArray(data.exercises) ||
    !Array.isArray(data.workouts) ||
    !Array.isArray(data.sets)
  ) {
    throw new Error('This file does not look like a THE GYM backup.');
  }

  return normalizeTrainingData({
    exercises: data.exercises as TrainingData['exercises'],
    workouts: data.workouts as TrainingData['workouts'],
    sets: data.sets as TrainingData['sets']
  });
}

export function exportSetsCsv(data: TrainingData): string {
  const exerciseById = new Map(data.exercises.map((exercise) => [exercise.id, exercise]));
  const workoutById = new Map(data.workouts.map((workout) => [workout.id, workout]));
  const rows = data.sets.flatMap((set) => {
    const workout = workoutById.get(set.workoutId);
    const exercise = exerciseById.get(set.exerciseId);

    if (!workout || !exercise) {
      return [];
    }

    return [
      [
        workout.date,
        workout.trainingDay,
        workout.wellness,
        workout.notes,
        exercise.name,
        set.intensity,
        set.sets,
        set.reps,
        set.weightKg,
        set.rpe ?? '',
        set.status,
        set.notes,
        set.averageVelocity ?? '',
        set.peakVelocity ?? '',
        set.romCm ?? '',
        set.averagePower ?? '',
        set.peakPower ?? '',
        set.tpvSeconds ?? ''
      ].map((value) => escapeCsv(String(value)))
    ];
  });

  return [CSV_HEADERS.join(','), ...rows.map((row) => row.join(','))].join('\n');
}

export function parseSetsCsv(raw: string): TrainingData {
  const [headerRow, ...dataRows] = parseCsv(raw).filter((row) => row.some((cell) => cell.trim() !== ''));

  if (!headerRow) {
    throw new Error('CSV must be a THE GYM export.');
  }

  const normalizedRows =
    headerRow.join(',') === CSV_HEADERS.join(',')
      ? dataRows.map((row) =>
          Object.fromEntries(CSV_HEADERS.map((header, columnIndex) => [header, row[columnIndex] ?? ''])) as CsvRow
        )
      : isSheetHeader(headerRow)
        ? dataRows.map((row) => normalizeSheetRow(headerRow, row))
        : null;

  if (!normalizedRows) {
    throw new Error('CSV must be a THE GYM export or the legacy training sheet.');
  }

  return parseNormalizedRows(normalizedRows);
}

export function downloadTextFile(filename: string, contents: string, mimeType: string): void {
  const blob = new Blob([contents], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function parseNormalizedRows(dataRows: CsvRow[]): TrainingData {
  const exercisesByName = new Map<string, Exercise>();
  const workoutsByKey = new Map<string, Workout>();
  const sets: WorkoutSet[] = [];
  const now = new Date().toISOString();

  dataRows.forEach((values, index) => {
    const exerciseName = values.exercise.trim();
    const date = normalizeDate(values.workout_date.trim());

    if (!exerciseName || !date) {
      return;
    }

    const exercise =
      exercisesByName.get(exerciseName) ??
      createExercise(slugify(exerciseName, 'exercise'), exerciseName);
    exercisesByName.set(exerciseName, exercise);

    const workoutKey = `${date}-${values.training_day}`;
    const workout =
      workoutsByKey.get(workoutKey) ??
      createWorkout(
        `workout-${slugify(workoutKey, String(index))}`,
        date,
        normalizeTrainingDay(values.training_day),
        normalizeWellness(values.wellness),
        values.workout_notes,
        now
      );
    workoutsByKey.set(workoutKey, workout);

    sets.push({
      id: `set-${slugify(`${workout.id}-${exercise.id}-${index}`, String(index))}`,
      workoutId: workout.id,
      exerciseId: exercise.id,
      intensity: normalizeIntensity(values.intensity),
      sets: numberOrZero(values.sets),
      reps: numberOrZero(values.reps),
      weightKg: numberOrZero(values.weight_kg),
      rpe: optionalNumber(values.rpe),
      status: normalizeStatus(values.status),
      notes: values.set_notes,
      averageVelocity: optionalNumber(values.average_velocity),
      peakVelocity: optionalNumber(values.peak_velocity),
      romCm: optionalNumber(values.rom_cm),
      averagePower: optionalNumber(values.average_power),
      peakPower: optionalNumber(values.peak_power),
      tpvSeconds: optionalNumber(values.tpv_seconds),
      createdAt: now
    });
  });

  return {
    exercises: [...exercisesByName.values()],
    workouts: [...workoutsByKey.values()],
    sets
  };
}

function createExercise(id: string, name: string): Exercise {
  return {
    id,
    name,
    category: 'accessory',
    archived: false
  };
}

function createWorkout(
  id: string,
  date: string,
  trainingDay: string,
  wellness: string,
  notes: string,
  now: string
): Workout {
  return {
    id,
    date,
    trainingDay,
    wellness,
    notes,
    createdAt: now,
    updatedAt: now
  };
}

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replaceAll('"', '""')}"`;
  }

  return value;
}

function parseCsv(raw: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let index = 0; index < raw.length; index += 1) {
    const char = raw[index];
    const next = raw[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === ',' && !inQuotes) {
      row.push(cell);
      cell = '';
      continue;
    }

    if ((char === '\n' || char === '\r') && !inQuotes) {
      if (char === '\r' && next === '\n') {
        index += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
      continue;
    }

    cell += char;
  }

  row.push(cell);
  rows.push(row);
  return rows;
}

function slugify(value: string, fallback: string): string {
  const slug = value
    .toLowerCase()
    .replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');

  return slug || fallback;
}

function numberOrZero(value: string): number {
  return Number(value.replace(',', '.')) || 0;
}

function optionalNumber(value: string): number | undefined {
  if (value.trim() === '') {
    return undefined;
  }

  return numberOrZero(value);
}

function normalizeStatus(value: string): SetStatus {
  if (value === 'Planned' || value === 'План') {
    return 'Planned';
  }

  if (value === 'Skipped' || value === 'Пропущено') {
    return 'Skipped';
  }

  return 'Completed';
}

function normalizeIntensity(value: string): string {
  const map: Record<string, string> = {
    Легкая: 'Light',
    Средняя: 'Moderate',
    Тяжелая: 'Heavy',
    Разгрузка: 'Deload',
    Техника: 'Technique'
  };

  return (map[value] ?? value) || 'Moderate';
}

function normalizeTrainingDay(value: string): string {
  const map: Record<string, string> = {
    ВЕРХ: 'Upper',
    НИЗ: 'Lower',
    Смешанная: 'Mixed'
  };

  return (map[value] ?? value) || 'Mixed';
}

function normalizeWellness(value: string): string {
  const map: Record<string, string> = {
    Отлично: 'Great',
    Нормально: 'Normal',
    Тяжело: 'Hard',
    'Боль/дискомфорт': 'Pain/discomfort',
    Недосып: 'Low sleep'
  };

  return (map[value] ?? value) || 'Normal';
}

function normalizeTrainingData(data: TrainingData): TrainingData {
  return {
    exercises: data.exercises,
    workouts: data.workouts.map((workout) => ({
      ...workout,
      trainingDay: normalizeTrainingDay(workout.trainingDay),
      wellness: normalizeWellness(workout.wellness)
    })),
    sets: data.sets.map((set) => ({
      ...set,
      intensity: normalizeIntensity(set.intensity),
      status: normalizeStatus(set.status)
    }))
  };
}

function normalizeSheetRow(headerRow: string[], row: string[]): CsvRow {
  const values = Object.fromEntries(headerRow.map((header, columnIndex) => [header, row[columnIndex] ?? '']));

  return {
    workout_date: values['Дата'] ?? '',
    training_day: values['День'] ?? '',
    wellness: values['Самочувствие'] ?? '',
    workout_notes: values['Комментарий'] ?? '',
    exercise: values['Упражнение'] ?? '',
    intensity: values['Интенсивность'] ?? '',
    sets: values['Подходы'] ?? '',
    reps: values['Повторы'] ?? '',
    weight_kg: values['Вес кг'] ?? '',
    rpe: values.RPE ?? '',
    status: values['Статус'] ?? '',
    set_notes: values['Комментарий'] ?? '',
    average_velocity: '',
    peak_velocity: '',
    rom_cm: '',
    average_power: '',
    peak_power: '',
    tpv_seconds: ''
  };
}

function isSheetHeader(headerRow: string[]): boolean {
  return ['Дата', 'День', 'Упражнение', 'Подходы', 'Повторы', 'Вес кг'].every((header) =>
    headerRow.includes(header)
  );
}

function normalizeDate(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const match = value.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);
  if (!match) {
    return value;
  }

  const first = Number(match[1]);
  const second = Number(match[2]);
  const year = match[3];
  const isMonthDayYear = first <= 12 && second > 12;
  const day = isMonthDayYear ? second : first;
  const month = isMonthDayYear ? first : second;

  return `${year}-${pad2(month)}-${pad2(day)}`;
}

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
