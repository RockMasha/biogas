import type { ChangeEvent, CSSProperties } from 'react';
import styles from './Slider.module.scss';

type SliderProps = {
  id: string;
  /** Видимий підпис або підпис для скрінрідера (labelHidden) */
  label: string;
  labelHidden?: boolean;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
  /** Значення з одиницями для aria-valuetext, напр. «120 голів» */
  valueText: string;
  disabled?: boolean;
};

/** Нативний range: клавіатура (стрілки, PageUp/PageDown, Home/End) працює з коробки. */
export const Slider = ({
  id,
  label,
  labelHidden = false,
  min,
  max,
  step,
  value,
  onChange,
  valueText,
  disabled,
}: SliderProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.currentTarget.valueAsNumber);
  const fill = max > min ? (Math.min(max, Math.max(min, value)) - min) / (max - min) : 0;

  return (
    <div className={styles.wrapper}>
      <label htmlFor={id} className={labelHidden ? styles.hiddenLabel : styles.label}>
        {label}
      </label>
      <input
        id={id}
        className={styles.slider}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        aria-valuetext={valueText}
        disabled={disabled}
        style={{ '--slider-fill': fill } as CSSProperties}
      />
    </div>
  );
};
