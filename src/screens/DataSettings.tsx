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
    downloadTextFile(`the-gym-backup-${today()}.json`, serializeBackup(data), 'application/json');
    setMessage('JSON backup is ready.');
  }

  function exportCsv() {
    downloadTextFile(`the-gym-sets-${today()}.csv`, exportSetsCsv(data), 'text/csv;charset=utf-8');
    setMessage('CSV file is ready.');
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
      setMessage(`Imported ${parsed.workouts.length} workouts and ${parsed.sets.length} rows.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not import this file.');
    } finally {
      event.target.value = '';
    }
  }

  async function handleClear() {
    if (!window.confirm('Clear all local data?')) {
      return;
    }

    await resetAll();
    setMessage('Local data cleared.');
  }

  async function handleDemo() {
    await seedDemo();
    setMessage('Demo data restored.');
  }

  return (
    <div className="screen-stack">
      <section className="top-bar">
        <div>
          <p className="eyebrow">Local database</p>
          <h1>Data</h1>
        </div>
        <div className="pill">
          <Database size={16} />
          <span>{data.sets.length} rows</span>
        </div>
      </section>

      <section className="metrics-grid">
        <article className="metric-card">
          <div className="metric-card__icon" aria-hidden="true">
            <Database size={19} />
          </div>
          <div>
            <p className="metric-card__title">Exercises</p>
            <strong>{data.exercises.length}</strong>
            <span>local</span>
          </div>
        </article>
        <article className="metric-card metric-card--green">
          <div className="metric-card__icon" aria-hidden="true">
            <Database size={19} />
          </div>
          <div>
            <p className="metric-card__title">Workouts</p>
            <strong>{data.workouts.length}</strong>
            <span>in IndexedDB</span>
          </div>
        </article>
      </section>

      <section className="content-section">
        <div className="section-heading">
          <div>
            <h2>Import / export</h2>
            <p>JSON for a full backup, CSV for spreadsheets.</p>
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
            <span>Import</span>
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
            <h2>Reset</h2>
            <p>This only affects data in this browser.</p>
          </div>
        </div>
        <div className="action-grid">
          <button className="ghost-button" onClick={handleDemo} type="button">
            <RotateCcw size={18} />
            <span>Demo</span>
          </button>
          <button className="danger-button" onClick={handleClear} type="button">
            <Trash2 size={18} />
            <span>Clear</span>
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
