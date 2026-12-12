import { memo, type CSSProperties } from 'react';
import { IconGlyph } from '@/components/ui/Icon';
import { HOUSE_ICONS_MAX } from '@/shared/consts/ui';
import {
  formatEnergy,
  formatInteger,
  formatMass,
  formatPercent,
  formatShare,
} from '@/shared/helpers/format';
import type { HousesScene as Scene } from '@/store';
import {
  ANIMAL_ROW,
  BUBBLE_RADIUS,
  DOOR,
  HOUSE,
  SCENE_WIDTH,
  SIZE_SCALE,
  SNOWFLAKES,
  TANK,
  WINDOW,
} from '../consts/scene';
import { layoutScene, type Slot } from '../helpers/layout';
import styles from './HousesView.module.scss';

type HousesSceneProps = {
  scene: Scene;
  /** Темний повноекранний режим */
  dark?: boolean;
  paused?: boolean;
  title: string;
};

type FarmItem = Scene['farms'][number];
type ReactorItem = Scene['reactors'][number];

const House = ({ farm, slot, snowing }: { farm: FarmItem; slot: Slot; snowing: boolean }) => {
  const { cx, baseY } = slot;
  const left = cx - HOUSE.width / 2;
  const bodyTop = baseY - HOUSE.bodyHeight;
  const roofTop = bodyTop - HOUSE.roofHeight;
  const windowsY = baseY - WINDOW.offsetY;
  const windowXs = [-1, 0, 1].map((i) => cx + i * (WINDOW.size + WINDOW.gap) - WINDOW.size / 2);
  const glowStyle = { '--glow': farm.windowGlow } as CSSProperties;

  return (
    <g>
      <text x={cx} y={roofTop - HOUSE.nameGap / 2} className={styles.name} textAnchor="middle">
        {farm.name}
      </text>
      {/* Дах і стіни кольору господарства */}
      <path
        d={`M${left - 8} ${bodyTop} L${cx} ${roofTop} L${left + HOUSE.width + 8} ${bodyTop} Z`}
        fill={farm.color}
      />
      {snowing && (
        <path
          className={styles.snowCap}
          d={`M${left - 8} ${bodyTop} L${cx} ${roofTop} L${left + HOUSE.width + 8} ${bodyTop} L${left + HOUSE.width - 4} ${bodyTop - 6} L${cx} ${roofTop + 8} L${left + 4} ${bodyTop - 6} Z`}
        />
      )}
      <rect
        x={left}
        y={bodyTop}
        width={HOUSE.width}
        height={HOUSE.bodyHeight}
        fill={farm.color}
        className={styles.wall}
      />
      {/* Вікна світяться пропорційно K: темні — енергії бракує */}
      {windowXs.map((x) => (
        <g key={x} style={glowStyle}>
          <rect
            x={x}
            y={windowsY}
            width={WINDOW.size}
            height={WINDOW.size}
            rx={2}
            className={styles.windowOff}
          />
          <rect
            x={x}
            y={windowsY}
            width={WINDOW.size}
            height={WINDOW.size}
            rx={2}
            className={styles.windowOn}
          />
        </g>
      ))}
      <rect
        x={cx - DOOR.width / 2}
        y={baseY - DOOR.height}
        width={DOOR.width}
        height={DOOR.height}
        className={styles.door}
      />
      <text
        x={cx}
        y={baseY + 16}
        className={`${styles.kLabel} ${styles[farm.status]}`}
        textAnchor="middle"
      >
        K {formatPercent(farm.selfSufficiencyPercent)}
      </text>
      {/* Тварини: кількість іконок ∝ N + точне число */}
      {farm.animals.map((animal, row) => {
        const y = baseY + ANIMAL_ROW.firstGap + 10 + row * ANIMAL_ROW.height;
        const x0 = cx - (ANIMAL_ROW.step * HOUSE_ICONS_MAX) / 2 - 16;
        return (
          <g key={animal.kindId}>
            <title>{`${animal.name}: ${formatInteger(animal.count)} голів`}</title>
            {Array.from({ length: animal.icons }, (_, i) => (
              <IconGlyph
                key={i}
                name={animal.icon}
                x={x0 + i * ANIMAL_ROW.step}
                y={y}
                size={ANIMAL_ROW.iconSize}
              />
            ))}
            <text x={x0 + animal.icons * ANIMAL_ROW.step + 6} y={y + 12} className={styles.count}>
              ×{formatInteger(animal.count)}
            </text>
          </g>
        );
      })}
      {farm.animals.length === 0 && (
        <text
          x={cx}
          y={baseY + ANIMAL_ROW.firstGap + 22}
          className={styles.muted}
          textAnchor="middle"
        >
          без тварин
        </text>
      )}
    </g>
  );
};

const Reactor = ({
  reactor,
  slot,
  period,
}: {
  reactor: ReactorItem;
  slot: Slot;
  period: Scene['period'];
}) => {
  const { cx, baseY } = slot;
  const width = TANK.maxWidth * SIZE_SCALE[reactor.sizeId];
  const left = cx - width / 2;
  const top = baseY - TANK.height;
  const levelHeight = TANK.height * reactor.fill;
  const levelTop = baseY - levelHeight;
  const clipId = `tank-${reactor.id}`;
  const bubbleXs = Array.from(
    { length: reactor.bubbles },
    (_, i) => left + ((i + 1) * width) / (reactor.bubbles + 1),
  );

  return (
    <g>
      <clipPath id={clipId}>
        <rect x={left} y={top} width={width} height={TANK.height} />
      </clipPath>
      {/* Пара над реактором з обігрівом узимку */}
      {reactor.steam &&
        [-1, 0, 1].map((i) => (
          <path
            key={i}
            className={styles.steam}
            style={{ animationDelay: `${(i + 1) * 0.8}s` } as CSSProperties}
            d={`M${cx + i * 22} ${top - TANK.domeHeight - 4} c -8 -10, 8 -18, 0 -28 c -8 -10, 8 -18, 0 -28`}
          />
        ))}
      {/* Купол — біогаз */}
      <path
        d={`M${left} ${top} Q${cx} ${top - TANK.domeHeight * 2} ${left + width} ${top} Z`}
        className={styles.dome}
      />
      <rect x={left} y={top} width={width} height={TANK.height} className={styles.tank} />
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={left}
          y={levelTop}
          width={width}
          height={levelHeight}
          className={reactor.overflow ? styles.levelOver : styles.level}
        />
        {bubbleXs.map((x, i) => (
          <circle
            key={i}
            cx={x}
            cy={baseY - 6}
            r={BUBBLE_RADIUS}
            className={styles.bubble}
            style={
              {
                animationDelay: `${(i * 0.37) % 2}s`,
                '--rise': `${-Math.max(levelHeight - 8, 0)}px`,
              } as CSSProperties
            }
          />
        ))}
      </g>
      {/* Полумʼя — обігрів (мезо й термо, у будь-якому сезоні) */}
      {reactor.steam && (
        <g>
          <path
            className={styles.flame}
            d={`M${left + width + 18} ${baseY} c-8 0-12-5-12-12 0-8 8-11 8-19 5 4 4 8 4 11 1-1 3-4 3-7 4 4 5 8 5 14 0 8-4 13-8 13Z`}
          />
          <text x={left + width + 30} y={baseY - 4} className={styles.flameLabel}>
            {formatEnergy(reactor.heatingKWh, period)}
          </text>
        </g>
      )}
      {/* Купа надлишкового гною */}
      {reactor.overflow && (
        <g>
          <path className={styles.heap} d={`M${left - 70} ${baseY} q 28 -40 56 0 Z`} />
          <text x={left - 42} y={baseY + 16} className={styles.heapLabel} textAnchor="middle">
            +{formatMass(reactor.surplusT, period)}
          </text>
        </g>
      )}
      <text x={cx} y={baseY + 22} className={styles.name} textAnchor="middle">
        {reactor.name}
      </text>
      <text x={cx} y={baseY + 40} className={styles.muted} textAnchor="middle">
        завантаження {formatShare(reactor.loadShare)}
      </text>
    </g>
  );
};

/** SVG-ілюстрація: будиночки з тваринами й реактори (сніг і пара — взимку). */
export const HousesScene = memo(
  ({ scene, dark = false, paused = false, title }: HousesSceneProps) => {
    const layout = layoutScene(
      scene.farms.map((f) => f.animals.length),
      scene.reactors.length,
    );
    const sceneStyle = { '--scene-height': `${layout.height}px` } as CSSProperties;

    return (
      <svg
        className={`${styles.scene} ${dark ? styles.dark : ''} ${paused ? styles.paused : ''}`}
        viewBox={`0 0 ${SCENE_WIDTH} ${layout.height}`}
        role="img"
        aria-label={title}
        style={sceneStyle}
      >
        <title>{title}</title>
        <rect width={SCENE_WIDTH} height={layout.height} className={styles.sky} />
        {layout.groundLines.map((y) => (
          <line key={y} x1={0} x2={SCENE_WIDTH} y1={y} y2={y} className={styles.ground} />
        ))}
        {scene.farms.map((farm, i) => {
          const slot = layout.farms[i];
          return slot ? (
            <House key={farm.id} farm={farm} slot={slot} snowing={scene.snowing} />
          ) : null;
        })}
        {scene.reactors.map((reactor, i) => {
          const slot = layout.reactors[i];
          return slot ? (
            <Reactor key={reactor.id} reactor={reactor} slot={slot} period={scene.period} />
          ) : null;
        })}
        {scene.farms.length === 0 && scene.reactors.length === 0 && (
          <text
            x={SCENE_WIDTH / 2}
            y={layout.height / 2}
            className={styles.muted}
            textAnchor="middle"
          >
            Додайте господарство й реактор
          </text>
        )}
        {scene.snowing &&
          SNOWFLAKES.map((flake, i) => (
            <circle
              key={i}
              cx={flake.x}
              cy={-10}
              r={flake.r}
              className={styles.snowflake}
              style={
                {
                  animationDelay: `${flake.delay}s`,
                  animationDuration: `${flake.duration}s`,
                } as CSSProperties
              }
            />
          ))}
      </svg>
    );
  },
);
HousesScene.displayName = 'HousesScene';
