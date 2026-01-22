import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getUserOrders } from '@/lib/store';
import { logoutAction } from '../actions';
import ProfileForm from '@/components/ProfileForm';
import styles from './page.module.css';

export default async function ProfilePage() {
    // 1. Check Session
    const sessionCookie = (await cookies()).get('session');

    if (!sessionCookie) {
        redirect('/login');
    }

    const user = JSON.parse(sessionCookie.value);

    // 2. Fetch Orders
    const orders = await getUserOrders(user.id);

    return (
        <main className={styles.main}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.welcome}>Hello, {user.name || 'User'}</h1>
                    <p className={styles.email}>{user.email}</p>
                </div>

                <form action={logoutAction}>
                    <button className={styles.logoutBtn}>Sign Out</button>
                </form>
            </div>

            {/* Courier & Preferences */}
            <ProfileForm user={user} />

            {/* Order History */}
            <div className={styles.historySection}>
                <h2 className={styles.welcome} style={{ fontSize: '1.5rem', marginBottom: '1.5rem' }}>Order History</h2>

                <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>Date</th>
                                <th>Item</th>
                                <th>Payment</th>
                                <th>Total</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', color: '#888' }}>
                                        No recent orders.
                                    </td>
                                </tr>
                            ) : (
                                orders.map(order => (
                                    <tr key={order.id}>
                                        <td>#{order.id.slice(-6)}</td>
                                        <td>{new Date(order.date).toLocaleDateString()}</td>
                                        <td>{order.itemName}</td>
                                        <td>
                                            <div style={{ fontSize: '0.9rem' }}>
                                                <div>{order.paymentDetails?.type || 'Full Payment'}</div>
                                                <div style={{ color: 'var(--brand-green)', fontSize: '0.8rem' }}>
                                                    Paid: ₱{(order.paymentDetails?.amountPaid || order.total).toLocaleString()}
                                                </div>
                                            </div>
                                        </td>
                                        <td>₱{order.total.toLocaleString()}</td>
                                        <td>
                                            <span className={`${styles.status} ${order.status === 'completed' ? styles.completed : styles.pending}`}>
                                                {order.status ? order.status.charAt(0).toUpperCase() + order.status.slice(1) : 'Pending'}
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </main>
    );
}
