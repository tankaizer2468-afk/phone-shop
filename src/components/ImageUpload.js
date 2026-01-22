'use client';

import { useState, useRef } from 'react';


export default function ImageUpload({ value, onChange, label = "Device Image" }) {
    const [isUploading, setIsUploading] = useState(false);
    const [preview, setPreview] = useState(value);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleFileSelect = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await processFile(file);
    };

    const handleDrop = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const file = e.dataTransfer.files?.[0];
        if (!file) return;
        await processFile(file);
    };

    const processFile = async (file) => {
        if (!file.type.startsWith('image/')) {
            setError('Please upload an image file');
            return;
        }

        setIsUploading(true);
        setError('');

        try {
            const result = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve(e.target.result);
                reader.onerror = (e) => reject(e);
                reader.readAsDataURL(file);
            });

            setPreview(result);
            onChange(result);
        } catch (err) {
            console.error(err);
            setError('Failed to process image');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="image-upload-container" style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem', fontSize: '0.9rem', color: '#ccc' }}>
                {label}
            </label>

            <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                onDrop={handleDrop}
                style={{
                    border: '2px dashed #444',
                    borderRadius: '8px',
                    padding: '1rem',
                    textAlign: 'center',
                    cursor: 'pointer',
                    backgroundColor: '#222',
                    transition: 'all 0.2s',
                    position: 'relative',
                    minHeight: '150px', // Fixed height for consistency
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    style={{ display: 'none' }}
                />

                {isUploading ? (
                    <div style={{ color: 'var(--brand-green)' }}>Uploading...</div>
                ) : preview ? (
                    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={preview}
                            alt="Preview"
                            style={{ maxHeight: '300px', maxWidth: '100%', borderRadius: '4px', objectFit: 'contain' }}
                        />
                        <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#888' }}>
                            Click or Drag to replace
                        </div>
                    </div>
                ) : (
                    <div style={{ color: '#888' }}>
                        <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📷</div>
                        <p>Click or Drag Image Here</p>
                    </div>
                )}
            </div>
            {error && <p style={{ color: '#ff4444', fontSize: '0.8rem', marginTop: '0.25rem' }}>{error}</p>}
        </div>
    );
}
