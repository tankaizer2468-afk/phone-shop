'use client';

import { useState, useEffect } from 'react';
import Button from '@/components/Button';
import Input from '@/components/Input';
import ImageUpload from '@/components/ImageUpload';
import styles from './PhoneForm.module.css';

export default function PhoneForm({ initialData, action, isEdit = false }) {
    const data = initialData || {};
    const [type, setType] = useState(data.type || 'android');
    const [formData, setFormData] = useState({
        name: data.name || '',
        price: data.price || '',
        storage: data.storage || '',
        color: data.color || '',
        issues: data.issues || '',
        ram: data.ram || '',
        batteryHealth: data.batteryHealth || '',
        description: data.description || '',
        imageUrl: data.imageUrl || ''
    });

    useEffect(() => {
        if (initialData) {
            if (initialData.type) setType(initialData.type);
            setFormData(prev => ({
                ...prev,
                ...initialData
            }));
        }
    }, [initialData]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    return (
        <form action={action} className={styles.form}>
            {isEdit && <input type="hidden" name="id" value={initialData.id} />}

            <div className={styles.row}>
                <div className={styles.inputGroup}>
                    <label className={styles.label}>Platform</label>
                    <select
                        name="type"
                        value={type}
                        onChange={(e) => setType(e.target.value)}
                        className={styles.select}
                    >
                        <option value="android">Android</option>
                        <option value="ios">iOS / iPhone</option>
                    </select>
                </div>
                <Input name="name" label="Device Name" value={formData.name} onChange={handleChange} required />
            </div>

            <div className={styles.row}>
                <Input name="price" label="Price (PHP)" type="number" value={formData.price} onChange={handleChange} required />
                <Input name="color" label="Color" value={formData.color} onChange={handleChange} required />
            </div>

            <div className={styles.row}>
                <Input name="storage" label="Storage" placeholder="e.g. 128GB" value={formData.storage} onChange={handleChange} required />
                <Input name="ram" label="RAM" placeholder="e.g. 8GB" value={formData.ram} onChange={handleChange} />
            </div>

            <div className={styles.row}>
                <Input name="batteryHealth" label="Battery Health" placeholder="e.g. 95% (iOS)" value={formData.batteryHealth} onChange={handleChange} />
            </div>

            <div className={styles.textareaWrapper}>
                <label className={styles.label}>Issues (Be Honest)</label>
                <textarea
                    name="issues"
                    className={styles.textarea}
                    placeholder="List any defects or 'None'..."
                    value={formData.issues}
                    onChange={handleChange}
                    rows={2}
                    required
                />
            </div>

            <div className={styles.textareaWrapper}>
                <label className={styles.label}>Description</label>
                <textarea
                    name="description"
                    className={styles.textarea}
                    rows={4}
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Inclusions, warranties, etc..."
                />
            </div>

            <ImageUpload
                value={formData.imageUrl}
                onChange={(url) => setFormData(prev => ({ ...prev, imageUrl: url }))}
            />

            <Button type="submit" className={styles.submitButton}>
                {isEdit ? 'Save Changes' : 'Post Listing'}
            </Button>
        </form>
    );
}
