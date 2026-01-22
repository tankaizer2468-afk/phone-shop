'use client'

import { useState } from 'react';
import { createPhoneAction, createBulkPhonesAction } from '../../actions';
import { parseSmartPaste, parseBulkPaste } from '../../../lib/smartParser';
import Button from '@/components/Button';
import PhoneForm from '@/components/PhoneForm';
import ImageUpload from '@/components/ImageUpload';
import CollageGenerator from '@/components/CollageGenerator';
import styles from './page.module.css';
import { generateCaption, parseRawInventory } from '../../../lib/captionGenerator';

export default function AddPhonePage() {
    const [smartText, setSmartText] = useState('');
    const [rawInventoryText, setRawInventoryText] = useState(''); // New state for Raw Input
    const [parsedData, setParsedData] = useState(null); // Single mode
    const [bulkData, setBulkData] = useState([]); // Bulk mode
    const [isBulkMode, setIsBulkMode] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [generatedCaption, setGeneratedCaption] = useState('');

    const handleSmartPaste = () => {
        const bulkItems = parseBulkPaste(smartText);

        if (bulkItems.length > 1) {
            setIsBulkMode(true);
            setBulkData(bulkItems.map((item, idx) => ({ ...item, id: idx, imageUrl: '' })));
            setParsedData(null);
        } else if (bulkItems.length === 1) {
            setIsBulkMode(false);
            const data = bulkItems[0];
            setParsedData(data);
            setBulkData([]);

            // Auto-generate caption for single item ONLY if not already generated
            // This prevents overwriting the user's chosen "random variation" from Step 1
            if (!data.sku) data.sku = 'KA' + Math.floor(1000 + Math.random() * 9000);

            if (!generatedCaption) {
                setGeneratedCaption(generateCaption(data));
            }
        } else {
            alert("No valid listings found!");
        }
    };

    const handleGenerateCaption = () => {
        if (!rawInventoryText) return;
        const data = parseRawInventory(rawInventoryText);
        const caption = generateCaption(data);
        setGeneratedCaption(caption);
    };

    const handleTransferToSmart = () => {
        setSmartText(generatedCaption);
        // Optionally auto-scroll to smart paste?
    };

    const handleBulkChange = (index, field, value) => {
        const newData = [...bulkData];
        newData[index][field] = value;
        setBulkData(newData);
    };

    const removeBulkItem = (index) => {
        const newData = bulkData.filter((_, i) => i !== index);
        if (newData.length === 0) setIsBulkMode(false);
        setBulkData(newData);
    };

    const handleBulkSave = async () => {
        if (bulkData.some(p => !p.imageUrl)) {
            alert("Please upload images for all items!");
            return;
        }

        setIsSaving(true);
        try {
            const result = await createBulkPhonesAction(bulkData);
            if (result.success) {
                alert(`Successfully posted ${result.count} items!`);
                setSmartText('');
                setBulkData([]);
                setIsBulkMode(false);
            } else {
                alert("Failed: " + result.error);
            }
        } catch (e) {
            console.error(e);
            alert("An error occurred");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <h1 className={styles.title}>List a Device</h1>

                {/* Collage Generator */}
                <CollageGenerator />

                {/* Generator Section */}
                <div className={styles.toolSection}>
                    <h2 className={styles.sectionTitle} style={{ marginBottom: '1rem' }}>Step 1: Caption Generator (Optional)</h2>
                    <div className={styles.splitRow}>
                        <div>
                            <label className={styles.label}>Raw Inventory Data</label>
                            <textarea
                                className={styles.textarea}
                                rows={6}
                                placeholder="Paste raw inventory data here:&#10;Brand: Samsung&#10;Unit: S22 Ultra&#10;Price: 8490..."
                                value={rawInventoryText}
                                onChange={(e) => setRawInventoryText(e.target.value)}
                            />
                            <Button type="button" onClick={handleGenerateCaption} variant="secondary" className={styles.smartButton}>
                                Generate Caption
                            </Button>
                        </div>

                        <div className={styles.genSection}>
                            <label className={styles.label}>Result Caption</label>
                            <textarea
                                className={styles.textarea}
                                rows={6}
                                placeholder="Result..."
                                value={generatedCaption}
                                onChange={(e) => setGeneratedCaption(e.target.value)}
                                style={{ color: '#00e676' }}
                            />
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <Button
                                    type="button"
                                    onClick={() => { navigator.clipboard.writeText(generatedCaption); alert('Copied!'); }}
                                    variant="secondary"
                                    disabled={!generatedCaption}
                                    style={{ flex: 1 }}
                                >
                                    Copy
                                </Button>
                                <Button
                                    type="button"
                                    onClick={handleTransferToSmart}
                                    disabled={!generatedCaption}
                                    style={{ flex: 1, backgroundColor: 'var(--primary-color)', color: 'white', fontSize: '0.9rem' }}
                                >
                                    Replace ↓
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        setSmartText(prev => prev ? prev + '\n\n' + generatedCaption : generatedCaption);
                                        setGeneratedCaption('');
                                        setRawInventoryText('');
                                    }}
                                    disabled={!generatedCaption}
                                    style={{ flex: 1, backgroundColor: 'var(--surface-hover)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', fontSize: '0.9rem' }}
                                >
                                    Add to List +
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>

                {!isBulkMode && (
                    <div className={styles.smartSection}>
                        <h2 className={styles.sectionTitle} style={{ marginBottom: '1rem' }}>Step 2: Smart Paste</h2>
                        <div style={{ marginBottom: '1rem' }}>
                            <label className={styles.label}>Final Listing Caption (Paste Here)</label>
                            <textarea
                                className={styles.textarea}
                                rows={10}
                                placeholder="Paste the final formatted caption here..."
                                value={smartText}
                                onChange={(e) => setSmartText(e.target.value)}
                            />
                            <Button type="button" onClick={handleSmartPaste} variant="secondary" className={styles.smartButton}>
                                Analyze & Auto-Fill Form
                            </Button>
                        </div>
                    </div>
                )}

                {isBulkMode && (
                    <div className="bulk-review">
                        <h2>Batch Review ({bulkData.length} Items)</h2>
                        <div style={{ overflowX: 'auto', marginBottom: '1rem' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid #444', textAlign: 'left' }}>
                                        <th style={{ padding: '0.5rem', width: '250px' }}>Image</th>
                                        <th style={{ padding: '0.5rem', width: '150px' }}>SKU</th>
                                        <th style={{ padding: '0.5rem', minWidth: '300px' }}>Name</th>
                                        <th style={{ padding: '0.5rem', width: '120px' }}>Price</th>
                                        <th style={{ padding: '0.5rem', width: '150px' }}>Color/Store</th>
                                        <th style={{ padding: '0.5rem', width: '60px' }}></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {bulkData.map((item, idx) => (
                                        <tr key={idx} style={{ borderBottom: '1px solid #333' }}>
                                            <td style={{ padding: '0.5rem', width: '250px' }}>
                                                <ImageUpload
                                                    value={item.imageUrl}
                                                    onChange={(url) => handleBulkChange(idx, 'imageUrl', url)}
                                                    label=""
                                                />
                                            </td>
                                            <td style={{ padding: '0.5rem', width: '150px' }}>
                                                <input
                                                    type="text"
                                                    value={item.sku || ''}
                                                    readOnly
                                                    style={{ width: '100%', padding: '0.25rem', background: '#222', border: '1px solid #444', color: 'var(--text-secondary)', fontSize: '0.9rem', textAlign: 'center' }}
                                                />
                                            </td>
                                            <td style={{ padding: '0.5rem', minWidth: '300px' }}>
                                                <input
                                                    type="text"
                                                    value={item.name}
                                                    onChange={(e) => handleBulkChange(idx, 'name', e.target.value)}
                                                    style={{ width: '100%', padding: '0.25rem', background: '#222', border: '1px solid #444', color: 'white' }}
                                                />
                                                <textarea
                                                    value={item.issues}
                                                    onChange={(e) => handleBulkChange(idx, 'issues', e.target.value)}
                                                    placeholder="Issues..."
                                                    rows={2}
                                                    style={{ width: '100%', marginTop: '0.25rem', fontSize: '0.8rem', background: '#222', border: '1px solid #444', color: '#ff9800' }}
                                                />
                                            </td>
                                            <td style={{ padding: '0.5rem', width: '120px' }}>
                                                <input
                                                    type="number"
                                                    value={item.price}
                                                    onChange={(e) => handleBulkChange(idx, 'price', e.target.value)}
                                                    style={{ width: '100%', padding: '0.25rem', background: '#222', border: '1px solid #444', color: 'var(--brand-green)' }}
                                                />
                                            </td>
                                            <td style={{ padding: '0.5rem', width: '150px' }}>
                                                <input
                                                    type="text"
                                                    value={item.storage}
                                                    onChange={(e) => handleBulkChange(idx, 'storage', e.target.value)}
                                                    placeholder="Storage"
                                                    style={{ width: '100%', padding: '0.25rem', marginBottom: '0.25rem', background: '#222', border: '1px solid #444', color: 'white' }}
                                                />
                                                <input
                                                    type="text"
                                                    value={item.color}
                                                    onChange={(e) => handleBulkChange(idx, 'color', e.target.value)}
                                                    placeholder="Color"
                                                    style={{ width: '100%', padding: '0.25rem', background: '#222', border: '1px solid #444', color: 'white' }}
                                                />
                                            </td>
                                            <td style={{ padding: '0.5rem' }}>
                                                <button
                                                    onClick={() => removeBulkItem(idx)}
                                                    style={{ color: '#ff4444', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem' }}
                                                >
                                                    🗑️
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div style={{ display: 'flex', gap: '1rem' }}>
                            <Button onClick={handleBulkSave} disabled={isSaving}>
                                {isSaving ? 'Posting All...' : `Post All ${bulkData.length} Items`}
                            </Button>
                            <Button variant="secondary" onClick={() => setIsBulkMode(false)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}

                {!isBulkMode && (
                    <>
                        <div className={styles.divider}>OR FILL MANUALLY</div>
                        <PhoneForm action={createPhoneAction} initialData={parsedData} />
                    </>
                )}
            </div>
        </main>
    );
}
