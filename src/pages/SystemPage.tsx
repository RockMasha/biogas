import { AppLayout } from '@/components/layout/AppLayout';
import { FloatingBar } from '@/components/layout/FloatingBar';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ViewSwitcher, type ViewOption } from '@/components/moduls/ViewSwitcher';
import { AllocationSettings } from '@/features/AllocationSettings';
import { PeriodSeasonSwitcher } from '@/features/PeriodSeasonSwitcher';
import { selectView, useAppDispatch, useAppSelector, viewSet } from '@/store';
import type { SystemView } from '@/types';
import { EditorPanel } from '@/widgets/EditorPanel';
import { FarmList } from '@/widgets/FarmList';
import { FormulaPanel } from '@/widgets/FormulaPanel';
import { ReactorList } from '@/widgets/ReactorList';
import { SystemSummary } from '@/widgets/SystemSummary';
import { TableView } from '@/widgets/TableView';
import styles from './SystemPage.module.scss';

const SOON = 'Зʼявиться в наступних етапах';

const VIEW_OPTIONS: ViewOption<SystemView>[] = [
  { value: 'schema', label: 'Схема', icon: 'schema', disabled: true, hint: SOON },
  { value: 'houses', label: 'Доміки', icon: 'house', disabled: true, hint: SOON },
  { value: 'charts', label: 'Графіки', icon: 'chart', disabled: true, hint: SOON },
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
          <AllocationSettings />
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
            {view === 'table' && <TableView />}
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
        </>
      }
    />
  );
};
