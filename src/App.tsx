import { BarChart3, Database, Dumbbell, ListChecks, PlusCircle } from 'lucide-react';
import { useState } from 'react';
import { BottomNav, type NavItem } from './components/BottomNav';
import { useTrainingData } from './hooks/useTrainingData';
import { AddWorkout } from './screens/AddWorkout';
import { Dashboard } from './screens/Dashboard';
import { DataSettings } from './screens/DataSettings';
import { ExerciseDetail } from './screens/ExerciseDetail';
import { TrainingLog } from './screens/TrainingLog';

type View = 'dashboard' | 'log' | 'add' | 'exercise' | 'data';

const navItems: NavItem<View>[] = [
  { id: 'dashboard', label: 'Метрики', icon: BarChart3 },
  { id: 'log', label: 'Журнал', icon: ListChecks },
  { id: 'add', label: 'Ввод', icon: PlusCircle },
  { id: 'exercise', label: 'Упражнения', icon: Dumbbell },
  { id: 'data', label: 'Данные', icon: Database }
];

export function App() {
  const training = useTrainingData();
  const [activeView, setActiveView] = useState<View>('dashboard');

  if (training.loading) {
    return (
      <main className="app-shell">
        <div className="loading-panel">Загружаю локальную базу...</div>
      </main>
    );
  }

  return (
    <main className="app-shell">
      {training.error ? <div className="error-banner">{training.error}</div> : null}
      {activeView === 'dashboard' ? <Dashboard data={training.data} /> : null}
      {activeView === 'log' ? <TrainingLog data={training.data} /> : null}
      {activeView === 'add' ? (
        <AddWorkout
          addExercise={training.addExercise}
          addWorkout={training.addWorkout}
          exercises={training.data.exercises}
          onSaved={() => setActiveView('log')}
        />
      ) : null}
      {activeView === 'exercise' ? <ExerciseDetail data={training.data} /> : null}
      {activeView === 'data' ? (
        <DataSettings
          data={training.data}
          replaceAll={training.replaceAll}
          resetAll={training.resetAll}
          seedDemo={training.seedDemo}
        />
      ) : null}
      <BottomNav activeView={activeView} items={navItems} onChange={setActiveView} />
    </main>
  );
}
