import styles from './Footer.module.scss';

type Source = {
  id: string;
  text: string;
  href?: string;
};

// Джерела моделі (docs/DOMAIN.md, розділ «Джерела»).
const SOURCES: readonly Source[] = [
  {
    id: '[A]',
    text: 'Vaskina I. et al. Ukraine’s Biogas Potential: A Comprehensive Assessment of Energy Yields and of Feedstock Availability. SSRN 5115686',
    href: 'https://doi.org/10.5281/zenodo.14710216',
  },
  {
    id: '[T]',
    text: 'Teleszewski T. J., Żukowski M. (2018). Analysis of heat loss of a biogas anaerobic digester in weather conditions in Poland. J. Ecol. Eng., 19(4), 242–250',
    href: 'https://doi.org/10.12911/22998993/89660',
  },
  {
    id: '[1], [2]',
    text: 'Джерела таблиці типів реакторів команди (повні посилання — перед захистом)',
  },
];

export const Footer = () => (
  <footer className={styles.footer}>
    <p className={styles.team}>
      Командний STEM-проєкт · Всеукраїнська STEM-школа «Повоєнне відновлення України» · напрям
      «Біоенергетика — біогаз із біомаси»
    </p>
    <ol className={styles.sources} aria-label="Джерела">
      {SOURCES.map((source) => (
        <li key={source.id} className={styles.source}>
          <span className={styles.sourceId}>{source.id}</span>
          {source.href ? (
            <a href={source.href} target="_blank" rel="noreferrer">
              {source.text}
            </a>
          ) : (
            <span>{source.text}</span>
          )}
        </li>
      ))}
    </ol>
  </footer>
);
