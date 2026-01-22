
import styles from './Card.module.css';

export default function Card({ children, hoverable = false, className = '' }) {
    return (
        <div className={`${styles.card} ${hoverable ? styles.hoverable : ''} ${className}`}>
            {children}
        </div>
    );
}
