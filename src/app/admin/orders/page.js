import { getAllOrders } from '@/lib/store';
import OrderTable from './OrderTable';
import styles from './page.module.css';

export default async function AdminOrdersPage() {
    const orders = await getAllOrders();

    // Sort by date desc
    const sortedOrders = [...orders].sort((a, b) => new Date(b.date) - new Date(a.date));

    return (
        <main className={styles.main}>
            <h1 className={styles.title}>Order Management</h1>
            <p className={styles.subtitle}>View and update customer orders.</p>
            <OrderTable orders={sortedOrders} />
        </main>
    );
}
