'use client';

import { useState } from 'react';
import { updateOrderStatusAction } from '../../actions';

export default function OrderTable({ orders }) {
    const [editingId, setEditingId] = useState(null);
    const [status, setStatus] = useState('');
    const [tracking, setTracking] = useState('');
    const [openDetailsId, setOpenDetailsId] = useState(null);

    const handleEdit = (order) => {
        setEditingId(order.id);
        setStatus(order.status || 'pending');
        setTracking(order.trackingNumber || '');
    };

    const handleSave = async (orderId) => {
        await updateOrderStatusAction(orderId, status, tracking);
        setEditingId(null);
    };

    const toggleDetails = (id) => {
        if (openDetailsId === id) {
            setOpenDetailsId(null);
        } else {
            setOpenDetailsId(id);
        }
    };

    return (
        <div style={{ overflowX: 'auto', paddingBottom: '100px' }}> {/* Added padding for dropdown space */}
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '1rem', color: '#ccc' }}>
                <thead>
                    <tr style={{ borderBottom: '1px solid #333', textAlign: 'left' }}>
                        <th style={{ padding: '0.75rem' }}>Order ID</th>
                        <th style={{ padding: '0.75rem' }}>User ID</th>
                        <th style={{ padding: '0.75rem' }}>Item</th>
                        <th style={{ padding: '0.75rem' }}>Total</th>
                        <th style={{ padding: '0.75rem' }}>Payment</th>
                        <th style={{ padding: '0.75rem' }}>Status</th>
                        <th style={{ padding: '0.75rem' }}>Details</th>
                        <th style={{ padding: '0.75rem' }}>Tracking #</th>
                        <th style={{ padding: '0.75rem' }}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.id} style={{ borderBottom: '1px solid #222' }}>
                            <td style={{ padding: '0.75rem' }}>{order.id.slice(-6)}</td>
                            <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>{order.userId}</td>
                            <td style={{ padding: '0.75rem' }}>{order.itemName}</td>
                            <td style={{ padding: '0.75rem' }}>₱{order.total.toLocaleString()}</td>
                            <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                                {order.paymentDetails?.type}<br />
                                <span style={{ color: 'var(--brand-green)' }}>₱{order.paymentDetails?.amountPaid?.toLocaleString()}</span>
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                                {editingId === order.id ? (
                                    <select
                                        value={status}
                                        onChange={(e) => setStatus(e.target.value)}
                                        style={{ padding: '0.25rem', borderRadius: '4px', backgroundColor: '#333', color: 'white', border: '1px solid #555' }}
                                    >
                                        <option value="pending">Pending</option>
                                        <option value="processing">Processing</option>
                                        <option value="shipped">Shipped</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                ) : (
                                    <span style={{
                                        padding: '0.25rem 0.5rem',
                                        borderRadius: '4px',
                                        fontSize: '0.8rem',
                                        backgroundColor: order.status === 'completed' ? 'var(--brand-green)' :
                                            order.status === 'pending' ? '#ff9800' :
                                                order.status === 'shipped' ? '#2196f3' : '#555',
                                        color: 'white'
                                    }}>
                                        {(order.status || 'Pending').toUpperCase()}
                                    </span>
                                )}
                            </td>
                            <td style={{ padding: '0.75rem', position: 'relative' }}>
                                <button
                                    onClick={() => toggleDetails(order.id)}
                                    style={{
                                        background: 'none',
                                        border: 'none',
                                        color: 'var(--brand-green)',
                                        cursor: 'pointer',
                                        fontSize: '0.9rem',
                                        textDecoration: 'underline'
                                    }}
                                >
                                    {openDetailsId === order.id ? 'Close info' : 'View Info'}
                                </button>

                                {openDetailsId === order.id && (
                                    <div style={{
                                        marginTop: '0.5rem',
                                        padding: '0.75rem',
                                        backgroundColor: '#222',
                                        borderRadius: '4px',
                                        position: 'absolute',
                                        zIndex: 10,
                                        border: '1px solid #444',
                                        minWidth: '220px',
                                        top: '100%',
                                        left: 0,
                                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                                    }}>
                                        <p style={{ marginBottom: '4px' }}><strong>Name:</strong> {order.shippingDetails?.fullName || 'N/A'}</p>
                                        <p style={{ marginBottom: '4px' }}><strong>Contact:</strong> {order.shippingDetails?.contactNumber || 'N/A'}</p>
                                        <p style={{ marginBottom: '4px' }}><strong>Courier:</strong> {order.shippingDetails?.courier?.toUpperCase() || 'N/A'}</p>
                                        {order.shippingDetails?.courier === 'lalamove' && (
                                            <>
                                                <p style={{ marginBottom: '4px' }}><strong>Addr:</strong> {order.shippingDetails?.lalamoveAddress}</p>
                                                {order.shippingDetails?.lalamoveCoordinates && (
                                                    <div style={{ marginTop: '0.5rem' }}>
                                                        <a
                                                            href={`https://www.google.com/maps?q=${order.shippingDetails.lalamoveCoordinates.lat},${order.shippingDetails.lalamoveCoordinates.lng}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                color: 'var(--brand-green)',
                                                                textDecoration: 'underline',
                                                                fontSize: '0.9rem',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.25rem'
                                                            }}
                                                        >
                                                            📍 View on Google Maps
                                                        </a>
                                                    </div>
                                                )}
                                                {/* Fallback for old orders with screenshots */}
                                                {order.shippingDetails?.locationScreenshot && !order.shippingDetails?.lalamoveCoordinates && (
                                                    <div style={{ marginTop: '0.5rem' }}>
                                                        <p style={{ marginBottom: '4px', fontSize: '0.9rem' }}><strong>Map Location:</strong></p>
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={order.shippingDetails.locationScreenshot}
                                                            alt="Location Screenshot"
                                                            style={{ maxWidth: '100%', borderRadius: '4px', border: '1px solid #444' }}
                                                        />
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {order.shippingDetails?.courier === 'lbc' && (
                                            <>
                                                <p style={{ marginBottom: '4px' }}><strong>Branch:</strong> {order.shippingDetails?.lbcBranch}</p>
                                                {order.shippingDetails?.lbcCoordinates && (
                                                    <div style={{ marginTop: '0.5rem' }}>
                                                        <a
                                                            href={`https://www.google.com/maps?q=${order.shippingDetails.lbcCoordinates.lat},${order.shippingDetails.lbcCoordinates.lng}`}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            style={{
                                                                color: 'var(--brand-green)',
                                                                textDecoration: 'underline',
                                                                fontSize: '0.9rem',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: '0.25rem'
                                                            }}
                                                        >
                                                            📍 View LBC Branch Location
                                                        </a>
                                                    </div>
                                                )}
                                                {/* Fallback for old orders with screenshots */}
                                                {order.shippingDetails?.branchScreenshot && !order.shippingDetails?.lbcCoordinates && (
                                                    <div style={{ marginTop: '0.5rem' }}>
                                                        <p style={{ marginBottom: '4px', fontSize: '0.9rem' }}><strong>Branch Screenshot:</strong></p>
                                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                                        <img
                                                            src={order.shippingDetails.branchScreenshot}
                                                            alt="Branch Screenshot"
                                                            style={{ maxWidth: '100%', borderRadius: '4px', border: '1px solid #444' }}
                                                        />
                                                    </div>
                                                )}
                                            </>
                                        )}
                                        {order.shippingDetails?.courier === 'jnt' && <p style={{ marginBottom: '4px' }}><strong>Addr:</strong> {order.shippingDetails?.address}</p>}
                                        {order.shippingDetails?.courier === 'pickup' && <p style={{ marginBottom: '4px' }}><strong>Sched:</strong> {order.shippingDetails?.pickupSchedule}</p>}
                                    </div>
                                )}
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                                {editingId === order.id ? (
                                    <input
                                        type="text"
                                        value={tracking}
                                        onChange={(e) => setTracking(e.target.value)}
                                        placeholder="Tracking #"
                                        style={{ padding: '0.25rem', width: '120px', backgroundColor: '#333', border: '1px solid #555', color: 'white' }}
                                    />
                                ) : (
                                    order.trackingNumber || '-'
                                )}
                            </td>
                            <td style={{ padding: '0.75rem' }}>
                                {editingId === order.id ? (
                                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                                        <button onClick={() => handleSave(order.id)} style={{ color: 'var(--brand-green)', background: 'none', border: 'none', cursor: 'pointer' }}>Save</button>
                                        <button onClick={() => setEditingId(null)} style={{ color: '#888', background: 'none', border: 'none', cursor: 'pointer' }}>Cancel</button>
                                    </div>
                                ) : (
                                    <button onClick={() => handleEdit(order)} style={{ color: '#ccc', background: 'none', border: '1px solid #555', padding: '0.25rem 0.5rem', borderRadius: '4px', cursor: 'pointer' }}>Edit</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
