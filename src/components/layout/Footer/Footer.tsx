import styles from './Footer.module.scss';

export const Footer = () => (
  <footer className={styles.footer}>
    <p className={styles.team}>
      Командний STEM-проєкт · Всеукраїнська STEM-школа «Повоєнне відновлення України» · напрям
      «Біоенергетика — біогаз із біомаси»
    </p>
  </footer>
);
