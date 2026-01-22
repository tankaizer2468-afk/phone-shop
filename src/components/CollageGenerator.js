'use client';

import { useState, useRef } from 'react';

export default function CollageGenerator() {
    const [images, setImages] = useState([null, null, null, null]); // Top-Left, Top-Right, Bottom-Left, Bottom-Right
    const [sku, setSku] = useState('');
    const [generatedImage, setGeneratedImage] = useState(null);
    const canvasRef = useRef(null);

    const handleImageUpload = (index, e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const newImages = [...images];
            newImages[index] = event.target.result;
            setImages(newImages);
        };
        reader.readAsDataURL(file);
    };

    const generateCollage = async () => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Set dimensions 2048x2048
        canvas.width = 2048;
        canvas.height = 2048;

        // Fill white background
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 2048, 2048);

        // Load all images
        const loadedImages = await Promise.all(images.map(src => {
            return new Promise((resolve) => {
                if (!src) {
                    resolve(null);
                    return;
                }
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = src;
            });
        }));

        // Draw 2x2 Grid
        // Quadrant size: 1024x1024 (half of 2048)
        // We want a small white border separator. Let's say 4px separator.
        // So actually we can just draw them at positions and draw a white cross over them or spacing.
        // The reference shows a tight grid with white separator.

        const positions = [
            { x: 0, y: 0 },       // TL
            { x: 1024, y: 0 },    // TR
            { x: 0, y: 1024 },    // BL
            { x: 1024, y: 1024 }  // BR
        ];

        // Draw Images
        positions.forEach((pos, i) => {
            const img = loadedImages[i];
            if (img) {
                // Draw image to cover the 1024x1024 square (object-fit: cover equivalent)
                drawImageCover(ctx, img, pos.x, pos.y, 1024, 1024);
            } else {
                // Placeholder if missing
                ctx.fillStyle = '#eee';
                ctx.fillRect(pos.x, pos.y, 1024, 1024);
            }
        });

        // Draw White Borders (Cross)
        ctx.fillStyle = '#ffffff';
        const borderThickness = 20;
        // Horizontal Line
        ctx.fillRect(0, 1024 - borderThickness / 2, 2048, borderThickness);
        // Vertical Line
        ctx.fillRect(1024 - borderThickness / 2, 0, borderThickness, 2048);

        // Draw SKU Badge
        if (sku) {
            drawSkuBadge(ctx, sku);
        }

        // Output
        setGeneratedImage(canvas.toDataURL('image/jpeg', 0.9));
    };

    const drawImageCover = (ctx, img, x, y, w, h) => {
        // Calculate scaling to cover
        const scale = Math.max(w / img.width, h / img.height);
        const nw = img.width * scale;
        const nh = img.height * scale;
        const nx = x + (w - nw) / 2;
        const ny = y + (h - nh) / 2;

        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
        ctx.drawImage(img, nx, ny, nw, nh);
        ctx.restore();
    };

    const drawSkuBadge = (ctx, text) => {
        const cx = 1024;
        const cy = 1024;

        ctx.save();
        // Configure Font to measure text
        const fontSize = 120; // Big font for 2048px
        ctx.font = `bold ${fontSize}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const textMetrics = ctx.measureText(text);
        const paddingX = 60;
        const paddingY = 40;
        const badgeWidth = textMetrics.width + (paddingX * 2);
        const badgeHeight = fontSize + paddingY;

        // Draw White Rounded Rect Background
        ctx.fillStyle = '#ffffff';
        // Rounded rect logic
        const r = 40; // radius
        const bx = cx - badgeWidth / 2;
        const by = cy - badgeHeight / 2;

        ctx.beginPath();
        ctx.roundRect(bx, by, badgeWidth, badgeHeight, r);
        ctx.fill();

        // Draw Text
        ctx.fillStyle = '#000000';
        ctx.fillText(text, cx, cy + 10); // +10 for visual centering tweak
        ctx.restore();
    };

    return (
        <div style={{
            backgroundColor: 'var(--surface-card)',
            padding: '1.5rem',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid var(--border-color)',
            marginBottom: '2rem'
        }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                AUTO COLLAGE GENERATOR (2048x2048)
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem', marginBottom: '1.5rem', maxWidth: '400px', margin: '0 auto 1.5rem auto' }}>
                {images.map((img, idx) => (
                    <div key={idx} style={{
                        aspectRatio: '1',
                        backgroundColor: '#222',
                        borderRadius: '8px',
                        overflow: 'hidden',
                        position: 'relative',
                        border: '1px dashed #444',
                        cursor: 'pointer'
                    }}>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleImageUpload(idx, e)}
                            style={{ position: 'absolute', width: '100%', height: '100%', opacity: 0, cursor: 'pointer', zIndex: 2 }}
                        />
                        {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt={`Slot ${idx + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#666', fontSize: '0.8rem' }}>
                                + Add Image {idx + 1}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', justifyContent: 'center', marginBottom: '1.5rem' }}>
                <input
                    type="text"
                    placeholder="Enter SKU (e.g. KA4534)"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    style={{
                        padding: '0.75rem',
                        borderRadius: '4px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-color)',
                        color: 'var(--text-primary)',
                        fontSize: '1rem',
                        textAlign: 'center',
                        textTransform: 'uppercase',
                        fontWeight: 'bold',
                        width: '200px'
                    }}
                />
                <button
                    onClick={generateCollage}
                    style={{
                        padding: '0.75rem 1.5rem',
                        backgroundColor: 'var(--primary-color)',
                        color: 'black',
                        border: 'none',
                        borderRadius: '4px',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                    }}
                >
                    Generate Collage ✨
                </button>
            </div>

            {/* Hidden Canvas for Processing */}
            <canvas ref={canvasRef} style={{ display: 'none' }} />

            {generatedImage && (
                <div style={{ textAlign: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                    <p style={{ marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Preview (Right click to save or use Download button)</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={generatedImage}
                        alt="Generated Collage"
                        style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', border: '1px solid #444', marginBottom: '1rem' }}
                    />
                    <br />
                    <a
                        href={generatedImage}
                        download={`Collage-${sku || 'Untitled'}.jpg`}
                        style={{
                            display: 'inline-block',
                            padding: '0.75rem 1.5rem',
                            backgroundColor: 'white',
                            color: 'black',
                            textDecoration: 'none',
                            borderRadius: '4px',
                            fontWeight: 'bold'
                        }}
                    >
                        Download Image ⬇️
                    </a>
                </div>
            )}
        </div>
    );
}
