import { useCallback } from 'react';
import { Drawer } from '@/components/ui/Drawer';
import { AnimalCatalog } from '@/features/AnimalCatalog';
import { FarmEditor } from '@/features/FarmEditor';
import { ReactorCreator, ReactorEditor } from '@/features/ReactorEditor';
import {
  editorClosed,
  selectCatalogOpen,
  selectEditingFarmId,
  selectEditingReactorId,
  selectReactorCreatorOpen,
  useAppDispatch,
  useAppSelector,
} from '@/store';
import styles from './EditorPanel.module.scss';

/** Бічна панель: редактор господарства або реактора. */
export const EditorPanel = () => {
  const dispatch = useAppDispatch();
  const farmId = useAppSelector(selectEditingFarmId);
  const reactorId = useAppSelector(selectEditingReactorId);
  const catalogOpen = useAppSelector(selectCatalogOpen);
  const creatorOpen = useAppSelector(selectReactorCreatorOpen);
  const close = useCallback(() => dispatch(editorClosed()), [dispatch]);

  const open = farmId !== null || reactorId !== null || catalogOpen || creatorOpen;
  const title = catalogOpen
    ? 'Види тварин'
    : creatorOpen
      ? 'Новий реактор'
      : farmId !== null
        ? 'Господарство'
        : 'Реактор';

  return (
    <Drawer
      open={open}
      label={`Редактор: ${title.toLowerCase()}`}
      onClose={close}
      header={<h2 className={styles.title}>{title}</h2>}
    >
      {farmId !== null && <FarmEditor key={farmId} farmId={farmId} />}
      {reactorId !== null && <ReactorEditor key={reactorId} reactorId={reactorId} />}
      {creatorOpen && <ReactorCreator />}
      {catalogOpen && <AnimalCatalog />}
    </Drawer>
  );
};
