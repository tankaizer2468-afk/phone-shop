
import styles from './Footer.module.css';

export default function Footer() {
    return (
        <footer className={styles.footer}>
            <div className={styles.content}>
                <p>&copy; {new Date().getFullYear()} Same Day Phone Shop. All rights reserved.</p>
            </div>
        </footer>
    );
}
