'use client'

import { useState } from 'react';
import { buyPhoneAction } from '../../../actions';
import Button from '@/components/Button';
import styles from './CheckoutForm.module.css';
import { useRouter } from 'next/navigation';

export default function CheckoutForm({ phone, user }) {
    const [paymentMethod, setPaymentMethod] = useState('gcash');
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const router = useRouter();

    const courier = user.profileData?.courier;
    const price = phone.price;

    // Calculate Down Payment
    let payAmount = 0;
    let isFullPayment = false;

    if (courier === 'jnt') {
        isFullPayment = true;
        payAmount = price; // + Shipping fee if applicable
    } else {
        // Down Payment Logic
        if (price <= 5000) payAmount = 500;
        else if (price <= 10000) payAmount = 1000;
        else if (price < 20000) payAmount = 2250;
        else if (price < 30000) payAmount = 3250;
        else if (price < 40000) payAmount = 4250;
        else {
            // For 40k+, continues pattern: 4250 + 1000 per 10k bracket
            const base = 4250;
            const extraBrackets = Math.floor((price - 30000) / 10000);
            payAmount = base + (extraBrackets * 1000);
        }
    }

    const remainingBalance = price - payAmount;

    const handlePayment = async () => {
        setLoading(true);
        // Simulate payment delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Construct Payment Details
        const paymentDetails = {
            amountPaid: payAmount,
            type: isFullPayment ? 'Full Payment' : 'Down Payment',
            method: paymentMethod === 'gcash' ? 'GCash' : 'Maya',
            remainingBalance: isFullPayment ? 0 : remainingBalance
        };

        // Construct Shipping Details
        const shippingDetails = {
            fullName: user.profileData?.fullName,
            contactNumber: user.profileData?.contactNumber,
            courier: user.profileData?.courier,
            // Specifics
            lalamoveAddress: user.profileData?.lalamoveAddress,
            lalamoveCoordinates: user.profileData?.lalamoveCoordinates,
            lbcBranch: user.profileData?.lbcBranch,
            lbcCoordinates: user.profileData?.lbcCoordinates,
            address: user.profileData?.courier === 'jnt' ?
                `${user.profileData.houseNumber}, ${user.profileData.street}, ${user.profileData.barangay}, ${user.profileData.city}` : '',
            pickupSchedule: user.profileData?.pickupSchedule,
            locationScreenshot: user.profileData?.locationScreenshot,
            branchScreenshot: user.profileData?.branchScreenshot
        };

        // Call server action to mark as sold and create order
        await buyPhoneAction(phone.id, user.id, phone, paymentDetails, shippingDetails);

        setLoading(false);
        setSuccess(true);

        // Redirect after a short delay
        setTimeout(() => {
            router.push('/');
        }, 2500);
    };

    if (success) {
        return (
            <div className={styles.container}>
                <div className={styles.successCard}>
                    <div className={styles.checkIcon}>✓</div>
                    <h1 className={styles.successTitle}>Payment Successful!</h1>
                    <p className={styles.successText}>You have successfully purchased the {phone.name}.</p>
                    <p className={styles.redirect}>Redirecting to homepage...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <h1 className={styles.title}>Checkout</h1>

            <div className={styles.orderSummary}>
                <div className={styles.imageWrapper}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={phone.imageUrl} alt={phone.name} className={styles.image} />
                </div>
                <div className={styles.details}>
                    <h2 className={styles.productName}>{phone.name}</h2>
                    <p className={styles.specs}>
                        {phone.storage} • {phone.color}
                    </p>
                    <p className={styles.price}>₱{phone.price.toLocaleString()}</p>
                </div>
            </div>

            {/* Delivery Details */}
            <div className={styles.deliverySection} style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: '#1e1e1e', borderRadius: '12px', border: '1px solid #333' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <h2 className={styles.subtitle} style={{ margin: 0, fontSize: '1.1rem' }}>Delivery Details</h2>
                    <a href="/profile" style={{ color: 'var(--brand-green)', fontSize: '0.9rem', textDecoration: 'underline' }}>Change</a>
                </div>

                <div style={{ color: '#ccc', fontSize: '0.95rem' }}>
                    <p style={{ fontWeight: 'bold', color: 'white', marginBottom: '0.25rem' }}>
                        {getFormattedCourierName(user.profileData?.courier)}
                    </p>

                    {/* Display specific details based on courier */}
                    {user.profileData?.courier === 'lalamove' && (
                        <p>📍 {user.profileData.lalamoveAddress}</p>
                    )}
                    {user.profileData?.courier === 'lbc' && (
                        <p>📦 Branch: {user.profileData.lbcBranch}</p>
                    )}
                    {user.profileData?.courier === 'jnt' && (
                        <p>🏠 {user.profileData.houseNumber}, {user.profileData.street}, {user.profileData.barangay}, {user.profileData.city}</p>
                    )}
                    {user.profileData?.courier === 'pickup' && (
                        <p>🏪 Pickup Schedule: {user.profileData.pickupSchedule}</p>
                    )}

                    <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: '#888' }}>
                        {user.profileData?.fullName} • {user.profileData?.contactNumber}
                    </p>
                </div>
            </div>

            {/* Ordering Process & Down Payment Policy */}
            <div className={styles.policySection} style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'rgba(255, 193, 7, 0.05)', borderRadius: '12px', border: '1px solid rgba(255, 193, 7, 0.2)', color: '#ccc', fontSize: '0.9rem', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
                <p style={{ fontWeight: 'bold', color: '#ffc107', marginBottom: '0.5rem' }}>Ito po ang process para makapagorder sa KITANG AYA PHONESHOP.</p>
                <p style={{ fontWeight: 'bold', marginBottom: '1rem' }}>TAKE NOTE: FIRST TO SEND DOWNPAYMENT POLICY PO TAYO.</p>

                <p style={{ fontWeight: 'bold', color: 'white' }}>STEP 1: DOWN PAYMENT BASE SA PRESYO NG UNIT</p>
                <ul style={{ listStyleType: 'none', paddingLeft: 0, marginTop: '0.5rem', marginBottom: '1rem' }}>
                    <li>• 5k pababa ang price — <strong>DP: 500 PESOS ONLY</strong></li>
                    <li>• 5.1K TO 10K ang price — <strong>DP: 1000 PESOS</strong></li>
                    <li>• 10.1K to 19,999 ang price — <strong>DP: 2,250 PESOS</strong></li>
                    <li>• 20.1K to 29,999 ang price — <strong>DP: 3,250 PESOS</strong></li>
                    <li>• 30.1k to 39,999 — <strong>DP: 4,250 pesos</strong></li>
                    <li>And so on and so forth.</li>
                </ul>

                <p style={{ fontStyle: 'italic', marginBottom: '1rem' }}>NOTE: The rest ng balance ay babayaran pagkarating ng item sa location nyo.</p>

                <p style={{ fontWeight: 'bold', color: 'white' }}>STEP 2: After magsend ng down payment, ipaconfirm sa staff, and then magsend ng SHIPMENT DETAILS</p>

                <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: '#888' }}>
                    PS: Kung nagtataka po, bakit different sa old downpayment, please be informed na may slight increase po tayo sa downpayment implemented as of JUNE 27, 2025 3:45PM , see this post for reference, salanat sa suport ka-kitang!: <a href="https://www.facebook.com/share/p/1V4kitmmN6/" target="_blank" style={{ color: 'var(--brand-green)', textDecoration: 'underline' }}>https://www.facebook.com/share/p/1V4kitmmN6/</a>
                </div>
            </div>

            {/* Payment Breakdown */}
            <div style={{ marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--surface)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#888' }}>
                    <span>Shipping Fee</span>
                    <span style={{ fontStyle: 'italic', fontSize: '0.9rem' }}>To be known (Admin will update)</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#888' }}>
                    <span>Total Unit Price</span>
                    <span>₱{price.toLocaleString()}</span>
                </div>

                {!isFullPayment && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: '#888' }}>
                        <span>Remaining Balance (Upon Receipt)</span>
                        <span>₱{remainingBalance.toLocaleString()}</span>
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)', fontWeight: 'bold', fontSize: '1.1rem' }}>
                    <span style={{ color: 'white' }}>Amount to Pay Now</span>
                    <span style={{ color: 'var(--brand-green)' }}>₱{payAmount.toLocaleString()}</span>
                </div>
                {isFullPayment && <p style={{ fontSize: '0.8rem', color: '#888', marginTop: '0.25rem', textAlign: 'right' }}>Full Payment Required for J&T</p>}
            </div>

            <div className={styles.paymentSection}>
                <h2 className={styles.subtitle}>Select Payment Method</h2>
                <div className={styles.methods}>
                    <button
                        className={`${styles.method} ${paymentMethod === 'gcash' ? styles.active : ''}`}
                        onClick={() => setPaymentMethod('gcash')}
                    >
                        <span className={styles.methodName}>GCash</span>
                        <span className={styles.methodLogo}>🔵</span>
                    </button>
                    <button
                        className={`${styles.method} ${paymentMethod === 'paymaya' ? styles.active : ''}`}
                        onClick={() => setPaymentMethod('paymaya')}
                    >
                        <span className={styles.methodName}>Maya</span>
                        <span className={styles.methodLogo}>🟢</span>
                    </button>
                </div>
            </div>

            <Button
                variant="primary"
                className={styles.payButton}
                onClick={handlePayment}
                disabled={loading}
            >
                {loading ? 'Processing...' : `Pay Now: ₱${payAmount.toLocaleString()}`}
            </Button>
        </div>
    );
}

function getFormattedCourierName(courierId) {
    switch (courierId) {
        case 'lalamove': return 'Lalamove (Same Day Delivery)';
        case 'lbc': return 'LBC (CASH ON PICKUP)';
        case 'jnt': return 'J&T Express';
        case 'pickup': return 'Store Pickup';
        default: return 'No Courier Selected';
    }
}
