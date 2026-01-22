'use client';

import { useState, useEffect } from 'react';
import styles from './SearchFilters.module.css';

export default function SearchFilters({ phones, onFilterChange }) {
    const [searchTerm, setSearchTerm] = useState('');
    const [filters, setFilters] = useState({
        storage: 'all',
        ram: 'all',
        sort: 'latest' // latest, price-asc, price-desc
    });

    // Extract unique options
    const storageOptions = [...new Set(phones.map(p => p.storage).filter(Boolean))].sort();
    const ramOptions = [...new Set(phones.map(p => p.ram).filter(Boolean))].sort();

    useEffect(() => {
        let result = [...phones];

        // 1. Search
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(lowerTerm) ||
                (p.description && p.description.toLowerCase().includes(lowerTerm)) ||
                (p.sku && p.sku.toLowerCase().includes(lowerTerm))
            );
        }

        // 2. Filter Storage
        if (filters.storage !== 'all') {
            result = result.filter(p => p.storage === filters.storage);
        }

        // 3. Filter RAM
        if (filters.ram !== 'all') {
            result = result.filter(p => p.ram === filters.ram);
        }

        // 4. Sort
        if (filters.sort === 'price-asc') {
            result.sort((a, b) => a.price - b.price);
        } else if (filters.sort === 'price-desc') {
            result.sort((a, b) => b.price - a.price);
        }
        // latest is default (assuming initial order is latest or handled by server, we just don't re-sort)

        onFilterChange(result);
    }, [searchTerm, filters, phones, onFilterChange]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    return (
        <div className={styles.container}>
            <div className={styles.searchRow}>
                <input
                    type="text"
                    placeholder="Search by name, description, or SKU..."
                    className={styles.searchInput}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className={styles.filtersRow}>
                <div className={styles.selectGroup}>
                    <label className={styles.label}>Storage</label>
                    <select
                        className={styles.select}
                        value={filters.storage}
                        onChange={(e) => handleFilterChange('storage', e.target.value)}
                    >
                        <option value="all">All Storage</option>
                        {storageOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>

                <div className={styles.selectGroup}>
                    <label className={styles.label}>RAM</label>
                    <select
                        className={styles.select}
                        value={filters.ram}
                        onChange={(e) => handleFilterChange('ram', e.target.value)}
                    >
                        <option value="all">All RAM</option>
                        {ramOptions.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                </div>

                <div className={styles.selectGroup}>
                    <label className={styles.label}>Sort By</label>
                    <select
                        className={styles.select}
                        value={filters.sort}
                        onChange={(e) => handleFilterChange('sort', e.target.value)}
                    >
                        <option value="latest">Latest</option>
                        <option value="price-asc">Price: Low to High</option>
                        <option value="price-desc">Price: High to Low</option>
                    </select>
                </div>
            </div>
        </div>
    );
}
