import { describe, expect, it } from 'vitest';
import {
  exportSetsCsv,
  parseBackup,
  parseSetsCsv,
  serializeBackup
} from './exportImport';
import type { TrainingData } from './types';

const data: TrainingData = {
  exercises: [{ id: 'bench', name: 'Bench Press', category: 'upper', archived: false }],
  workouts: [
    {
      id: 'workout-1',
      date: '2026-06-25',
      trainingDay: 'Upper',
      wellness: 'Normal',
      notes: 'Top day',
      createdAt: '2026-06-25T09:00:00.000Z',
      updatedAt: '2026-06-25T09:00:00.000Z'
    }
  ],
  sets: [
    {
      id: 'set-1',
      workoutId: 'workout-1',
      exerciseId: 'bench',
      intensity: 'Heavy',
      sets: 3,
      reps: 3,
      weightKg: 100,
      rpe: 9.5,
      status: 'Completed',
      notes: 'Felt sharp',
      averageVelocity: 0.72,
      createdAt: '2026-06-25T09:05:00.000Z'
    }
  ]
};

describe('training data import and export', () => {
  it('serializes and parses a JSON backup', () => {
    const serialized = serializeBackup(data);
    const parsed = parseBackup(serialized);

    expect(parsed).toEqual(data);
  });

  it('exports set rows to spreadsheet-friendly CSV', () => {
    const csv = exportSetsCsv(data);

    expect(csv.split('\n')[0]).toBe(
      'workout_date,training_day,wellness,workout_notes,exercise,intensity,sets,reps,weight_kg,rpe,status,set_notes,average_velocity,peak_velocity,rom_cm,average_power,peak_power,tpv_seconds'
    );
    expect(csv).toContain('2026-06-25,Upper,Normal,Top day,Bench Press,Heavy,3,3,100,9.5,Completed,Felt sharp,0.72');
  });

  it('parses exported CSV back into local training data', () => {
    const csv = exportSetsCsv(data);
    const parsed = parseSetsCsv(csv);

    expect(parsed.exercises).toHaveLength(1);
    expect(parsed.exercises[0].name).toBe('Bench Press');
    expect(parsed.workouts).toHaveLength(1);
    expect(parsed.workouts[0].date).toBe('2026-06-25');
    expect(parsed.sets).toHaveLength(1);
    expect(parsed.sets[0].weightKg).toBe(100);
    expect(parsed.sets[0].averageVelocity).toBe(0.72);
  });

  it('parses the original Russian sheet CSV shape', () => {
    const csv = [
      'Дата,Неделя,День,Упражнение,Интенсивность,Подходы,Повторы,Вес кг,Объем кг,RPE,Статус,Самочувствие,Комментарий,e1RM,Месяц',
      '25.06.2026,26,ВЕРХ,Жим лёжа,Тяжелая,3,3,100,900,9.5,Выполнено,Нормально,Top day,110,июнь'
    ].join('\n');
    const parsed = parseSetsCsv(csv);

    expect(parsed.exercises[0].name).toBe('Жим лёжа');
    expect(parsed.workouts[0].date).toBe('2026-06-25');
    expect(parsed.workouts[0].trainingDay).toBe('Upper');
    expect(parsed.workouts[0].wellness).toBe('Normal');
    expect(parsed.sets[0].intensity).toBe('Heavy');
    expect(parsed.sets[0].status).toBe('Completed');
    expect(parsed.sets[0].weightKg).toBe(100);
    expect(parsed.sets[0].notes).toBe('Top day');
  });
});
