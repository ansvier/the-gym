import { Database, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';
import {
  downloadTextFile,
  exportSetsCsv,
  parseBackup,
  parseSetsCsv,
  serializeBackup
} from '../domain/exportImport';
import type { TrainingData } from '../domain/types';

interface DataSettingsProps {
  data: TrainingData;
  replaceAll: (data: TrainingData) => Promise<void>;
  resetAll: () => Promise<void>;
  seedDemo: () => Promise<void>;
}

export function DataSettings({ data, replaceAll, resetAll, seedDemo }: DataSettingsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  function exportJson() {
    downloadTextFile(`hecto-backup-${today()}.json`, serializeBackup(data), 'application/json');
    setMessage('JSON backup подготовлен.');
  }

  function exportCsv() {
    downloadTextFile(`hecto-sets-${today()}.csv`, exportSetsCsv(data), 'text/csv;charset=utf-8');
    setMessage('CSV файл подготовлен.');
  }

  async function handleImport(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const raw = await file.text();
      const parsed = file.name.endsWith('.json') || raw.trim().startsWith('{') ? parseBackup(raw) : parseSetsCsv(raw);
      await replaceAll(parsed);
      setMessage(`Импортировано: ${parsed.workouts.length} тренировок, ${parsed.sets.length} строк.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось импортировать файл.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleClear() {
    if (!window.confirm('Очистить все локальные данные?')) {
      return;
    }

    await resetAll();
    setMessage('Локальные данные очищены.');
  }

  async function handleDemo() {
    await seedDemo();
    setMessage('Демо-данные восстановлены.');
  }

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">Локальная база</p>
          <h1>Данные</h1>
        </div>
        <div className="pill">
          <Database size={16} />
          <span>{data.sets.length} строк</span>
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <div className="metric-card__icon" aria-hidden="true">
            <Database size={19} />
          </div>
          <div>
            <p className="metric-card__title">Упражнения</p>
            <strong>{data.exercises.length}</strong>
            <span>локально</span>
          </div>
        </article>
        <article className="metric-card metric-card--green">
          <div className="metric-card__icon" aria-hidden="true">
            <Database size={19} />
          </div>
          <div>
            <p className="metric-card__title">Тренировки</p>
            <strong>{data.workouts.length}</strong>
            <span>в IndexedDB</span>
          </div>
        </article>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Импорт / экспорт</h2>
            <p>JSON для полного backup, CSV для таблиц.</p>
          </div>
        </div>
        <div className="action-grid">
          <button className="primary-button" onClick={exportJson} type="button">
            <Download size={18} />
            <span>JSON backup</span>
          </button>
          <button className="ghost-button" onClick={exportCsv} type="button">
            <Download size={18} />
            <span>CSV</span>
          </button>
          <button className="ghost-button" onClick={() => fileInputRef.current?.click()} type="button">
            <Upload size={18} />
            <span>Импорт</span>
          </button>
          <input
            accept=".json,.csv,text/csv,application/json"
            className="sr-only"
            onChange={handleImport}
            ref={fileInputRef}
            type="file"
          />
        </div>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Сброс</h2>
            <p>Работает только с данными в этом браузере.</p>
          </div>
        </div>
        <div className="action-grid">
          <button className="ghost-button" onClick={handleDemo} type="button">
            <RotateCcw size={18} />
            <span>Демо</span>
          </button>
          <button className="danger-button" onClick={handleClear} type="button">
            <Trash2 size={18} />
            <span>Очистить</span>
          </button>
        </div>
      </section>

      {message ? <p className="toast-message">{message}</p> : null}
    </div>
  );
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

