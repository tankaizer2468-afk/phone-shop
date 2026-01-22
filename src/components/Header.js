import { cookies } from 'next/headers';
import Link from 'next/link';
import styles from './Header.module.css';

export default async function Header() {
    const session = (await cookies()).get('session');

    return (
        <header className={styles.header}>
            <div className={styles.container}>
                <Link href="/" className={styles.logo}>
                    <span className={styles.brandGreen}>Kitang AYA</span>
                    <span className={styles.brandWhite}>Phoneshop</span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/logo.jpg" alt="Logo" className={styles.logoImage} />
                </Link>
                <nav className={styles.nav}>
                    <Link href="/" className={styles.link}>Store</Link>
                    <Link href="/admin/add" className={styles.link}>Sell Device</Link>

                    {session ? (
                        <Link href="/profile" className={`${styles.link} ${styles.highlight}`}>Hello, {JSON.parse(session.value).name || 'User'}</Link>
                    ) : (
                        <>
                            <Link href="/login" className={styles.link}>Login</Link>
                            <Link href="/register" className={`${styles.link} ${styles.highlight}`}>Sign Up</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
