
import { getPhones } from '../lib/store';
import PhoneGrid from '../components/PhoneGrid';
import styles from './page.module.css';

export default async function Home() {
  const phones = await getPhones();

  return (
    <main className={styles.main}>
      <section className={styles.hero}>
        <h1 className={styles.title}>AFFORDABLE SECONDHAND AND MALLPULLOUT PHONE SUPPLIER NG PINAS</h1>
        <p className={styles.subtitle}>Quality checked, honest conditions, affordable prices.</p>
      </section>

      <PhoneGrid initialPhones={phones} />
    </main>
  );
}
