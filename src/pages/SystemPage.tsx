import { lazy, Suspense } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { FloatingBar } from '@/components/layout/FloatingBar';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ViewSwitcher, type ViewOption } from '@/components/moduls/ViewSwitcher';
import { AllocationSettings } from '@/features/AllocationSettings';
import { ScenarioIO } from '@/features/ScenarioIO';
import { PeriodSeasonSwitcher } from '@/features/PeriodSeasonSwitcher';
import { selectView, useAppDispatch, useAppSelector, viewSet } from '@/store';
import type { SystemView } from '@/types';
import { EditorPanel } from '@/widgets/EditorPanel';
import { FarmList } from '@/widgets/FarmList';
import { FormulaPanel } from '@/widgets/FormulaPanel';
import { HousesView } from '@/widgets/HousesView';
import { ReactorList } from '@/widgets/ReactorList';
import { SystemSummary } from '@/widgets/SystemSummary';
import { TableView } from '@/widgets/TableView';
import { ToastStack } from '@/widgets/ToastStack';
import styles from './SystemPage.module.scss';

// Графіки (recharts) — окремий чанк, щоб перший екран вантажився швидше.
const ChartsView = lazy(() =>
  import('@/widgets/ChartsView').then((module) => ({ default: module.ChartsView })),
);

const VIEW_OPTIONS: ViewOption<SystemView>[] = [
  { value: 'houses', label: 'Доміки', icon: 'house' },
  { value: 'charts', label: 'Графіки', icon: 'chart' },
  { value: 'table', label: 'Таблиця', icon: 'table' },
];

/** Єдина сторінка застосунку: три зони + плаваючі меню (docs/DESIGN.md, розділ 6). */
export const SystemPage = () => {
  const dispatch = useAppDispatch();
  const view = useAppSelector(selectView);

  return (
    <AppLayout
      floating={
        <FloatingBar label="Налаштування системи">
          <div className={styles.settings}>
            <ScenarioIO />
            <AllocationSettings />
          </div>
        </FloatingBar>
      }
      header={<Header controls={<PeriodSeasonSwitcher />} />}
      left={
        <div className={styles.left}>
          <FarmList />
          <ReactorList />
        </div>
      }
      center={
        <div className={styles.center}>
          <div key={view} className={styles.view}>
            {view === 'houses' && <HousesView />}
            {view === 'table' && <TableView />}
            {view === 'charts' && (
              <Suspense fallback={<p className={styles.loading}>Завантаження графіків…</p>}>
                <ChartsView />
              </Suspense>
            )}
          </div>
          <FormulaPanel />
        </div>
      }
      right={<SystemSummary />}
      footer={<Footer />}
      overlays={
        <>
          <ViewSwitcher
            options={VIEW_OPTIONS}
            value={view}
            onChange={(value) => dispatch(viewSet(value))}
          />
          <EditorPanel />
          <ToastStack />
        </>
      }
    />
  );
};
