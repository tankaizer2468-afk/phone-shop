
import { getPhoneById } from '@/lib/store';
import { deletePhoneAction } from '@/app/actions';
import styles from './page.module.css';
import Button from '@/components/Button';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export default async function PhonePage({ params }) {
    const { id } = await params;
    const phone = await getPhoneById(id);

    if (!phone) {
        notFound();
    }

    return (
        <div className={styles.container}>
            <Link href="/" className={styles.backLink}>← Back to Store</Link>

            <div className={styles.grid}>
                <div className={styles.imageCol}>
                    <div className={styles.imageWrapper}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={phone.imageUrl} alt={phone.name} className={styles.image} />
                        {phone.sold && <div className={styles.soldBadge}>SOLD</div>}
                    </div>
                </div>
                <div className={styles.infoCol}>
                    <div>
                        <div className={styles.badgeRow}>
                            <span className={styles.typeBadge}>{phone.type === 'ios' ? 'iOS' : 'Android'}</span>
                            <span className={styles.colorBadge}>{phone.color}</span>
                        </div>
                        <h1 className={styles.name}>{phone.name}</h1>
                        <p className={styles.price}>₱{phone.price.toLocaleString()}</p>
                    </div>

                    <div className={styles.divider} />

                    <div className={styles.specsGrid}>
                        <div className={styles.specItem}>
                            <span className={styles.specLabel}>Storage</span>
                            <span className={styles.specValue}>{phone.storage}</span>
                        </div>

                        {phone.type === 'android' && (
                            <div className={styles.specItem}>
                                <span className={styles.specLabel}>RAM</span>
                                <span className={styles.specValue}>{phone.ram}</span>
                            </div>
                        )}

                        {phone.type === 'ios' && (
                            <div className={styles.specItem}>
                                <span className={styles.specLabel}>Battery Health</span>
                                <span className={styles.specValue}>{phone.batteryHealth}</span>
                            </div>
                        )}
                    </div>

                    <div className={styles.section}>
                        <h3 className={styles.label}>Issues</h3>
                        <p className={`${styles.value} ${(phone.issues !== 'None' &&
                                phone.issues !== 'none' &&
                                !phone.issues.toLowerCase().includes('no issue'))
                                ? styles.hasIssues
                                : styles.noIssue
                            }`}>
                            {phone.issues}
                        </p>
                    </div>

                    <div className={styles.section}>
                        <h3 className={styles.label}>Description</h3>
                        <p className={styles.description}>{phone.description}</p>
                    </div>

                    <div className={styles.actions}>
                        {phone.sold ? (
                            <Button disabled className={styles.buyButton}>Sold Out</Button>
                        ) : (
                            <Link href={`/phone/${phone.id}/buy`} style={{ width: '100%' }}>
                                <Button variant="primary" className={styles.buyButton}>Buy Now</Button>
                            </Link>
                        )}
                    </div>

                    {/* Admin Controls */}
                    <div className={styles.adminControls}>
                        <Link href={`/admin/edit/${phone.id}`} className={styles.editLink}>
                            Edit Details
                        </Link>
                        <form action={deletePhoneAction}>
                            <input type="hidden" name="id" value={phone.id} />
                            <button type="submit" className={styles.deleteBtn}>Delete Listing</button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
