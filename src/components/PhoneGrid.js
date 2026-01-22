'use client';

import { useState } from 'react';
import Link from 'next/link';
import Card from './Card';
import SearchFilters from './SearchFilters';
import styles from '../app/page.module.css'; // Reuse page styles

export default function PhoneGrid({ initialPhones }) {
    const [filteredPhones, setFilteredPhones] = useState(initialPhones);

    return (
        <>
            <SearchFilters phones={initialPhones} onFilterChange={setFilteredPhones} />

            <section className={styles.grid}>
                {filteredPhones.filter(p => !p.sold).length === 0 && filteredPhones.length > 0 && (
                    <p className={styles.empty}>No available items found matching your criteria.</p>
                )}

                {filteredPhones.length === 0 && (
                    <p className={styles.empty}>No phones listed.</p>
                )}

                {filteredPhones.map(phone => (
                    <Link href={`/phone/${phone.id}`} key={phone.id} className={styles.link}>
                        <Card hoverable className={styles.phoneCard}>
                            <div className={styles.imageWrapper}>
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={phone.imageUrl} alt={phone.name} className={styles.image} />
                                {phone.sold && <div className={styles.soldBadge}>SOLD</div>}
                            </div>
                            <div className={styles.cardContent}>
                                <div className={styles.headerRow}>
                                    <h3 className={styles.phoneName}>{phone.name}</h3>
                                    <span className={styles.price}>₱{phone.price.toLocaleString()}</span>
                                </div>

                                <div className={styles.specsRow}>
                                    <span className={styles.specTag}>{phone.storage}</span>
                                    <span className={styles.specTag}>{phone.color}</span>
                                    {phone.type === 'ios' && <span className={styles.specTag}>BH {phone.batteryHealth}</span>}
                                    {phone.type === 'android' && <span className={styles.specTag}>{phone.ram}</span>}
                                </div>

                                <div className={styles.issuesPreview}>
                                    {(phone.issues === 'None' || phone.issues === 'none' || phone.issues.toLowerCase().includes('no issue')) ? (
                                        <span className={styles.noIssue}>✓ No Issues {phone.issues.toLowerCase().includes('open line') ? '• Open Line' : ''}</span>
                                    ) : (
                                        <span className={styles.issueAlert}>! {phone.issues}</span>
                                    )}
                                </div>
                            </div>
                        </Card>
                    </Link>
                ))}
            </section>
        </>
    );
}
