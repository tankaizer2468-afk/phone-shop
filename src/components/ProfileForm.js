'use client';

import { useState, useTransition } from 'react';
import { useSearchParams } from 'next/navigation';
import Button from './Button';
import styles from './ProfileForm.module.css';
import { saveProfilePreferences } from '../app/actions';
import dynamic from 'next/dynamic';

const LocationPicker = dynamic(() => import('./LocationPicker'), { ssr: false });
const BranchSelector = dynamic(() => import('./BranchSelector'), { ssr: false });

export default function ProfileForm({ user }) {
    const [selectedCourier, setSelectedCourier] = useState(user.profileData?.courier || null);
    const [isPending, startTransition] = useTransition();
    const [statusMessage, setStatusMessage] = useState('');

    const [formData, setFormData] = useState({
        fullName: user.name || '',
        contactNumber: '',
        // Lalamove
        lalamoveAddress: '',
        lalamoveCoordinates: null,
        // LBC
        lbcBranch: '',
        lbcCoordinates: null,
        branchScreenshot: null,
        // J&T
        houseNumber: '',
        street: '',
        barangay: '',
        city: '',
        province: '',
        landmark: '',
        // Pickup
        pickupSchedule: '',
        ...user.profileData // Merge existing preferences
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const { name, files } = e.target;
        if (files && files.length > 0) {
            setFormData(prev => ({ ...prev, [name]: files[0] }));
        } else {
            setFormData(prev => ({ ...prev, [name]: null }));
        }
    };

    const validateForm = () => {
        if (!formData.fullName || !formData.contactNumber) return false;

        switch (selectedCourier) {
            case 'lalamove':
                return !!formData.lalamoveAddress && !!formData.lalamoveCoordinates;
            case 'lbc':
                return !!formData.lbcBranch && !!formData.lbcCoordinates;
            case 'jnt':
                return !!formData.houseNumber && !!formData.street && !!formData.barangay && !!formData.city && !!formData.province;
            case 'pickup':
                return !!formData.pickupSchedule;
            default:
                return false;
        }
    };

    const handleSave = () => {
        setStatusMessage('');

        if (!selectedCourier) {
            setStatusMessage('Please select a courier. ❌');
            return;
        }

        if (!validateForm()) {
            setStatusMessage('Please fill in all required fields and attach necessary screenshots. ❌');
            return;
        }

        startTransition(async () => {
            try {
                // Upload files if present
                // Lalamove and LBC use coordinates now, so we skip file uploads

                const dataToSave = {
                    ...formData,
                    courier: selectedCourier
                };

                const result = await saveProfilePreferences(user.id, dataToSave);
                if (result.success) {
                    setStatusMessage('Preferences saved successfully! ✅');
                    // Update local state is not needed for coordinates as they are already in state


                    // Hide message after 3 seconds
                    setTimeout(() => setStatusMessage(''), 3000);
                } else {
                    setStatusMessage('Failed to save. Please try again. ❌');
                }
            } catch (error) {
                console.error(error);
                setStatusMessage(`An error occurred: ${error.message} ❌`);
            }
        });
    };

    const couriers = [
        {
            id: 'lalamove',
            name: '1. LALAMOVE COD (gcash or cash payment)',
            description: 'Nakalocate po kami sa BATASAN HILLS QUEZON CITY, any location na malapit sa amin, pwede tayong mag lalamove, same-day-delivery na po yan, matatanggap nyo kaagad.'
        },
        {
            id: 'lbc',
            name: '2. LBC CASH ON PICKUP',
            description: 'Para sa mga taga province, via LBC branch lamang po tayo, pipickupin nyo po sa pinakamalapit na LBC branch ang item na inorder nyo, doon nyo na din babayaran ang item. Ibibigay nyo samin ang address ng pinakamalapit na LBC branch, After maiprocess ang order nyo, magbibigay kami ng RECEIPT AT TRACKING para matrack nyo po ang inying order, once READY TO PICKUP na ang item, pwede nyo nang puntahan sa branch.'
        },
        {
            id: 'jnt',
            name: '3. JNT EXPRESS (Full Payment + SF First Before Door-To-Door Delivery)',
            description: 'Para lamang ito sa mga willing mag full-payment first at gusto ng DOOR TO DOOR DELIVERY, ihahatid mismo sa bahay ninyo, pero as of now, wala tayong COD feature, kumbaga, wala nang sisingilin ang rider pagkahatid ng parcel sa address nyo, kaya rquired na full payment first kasama ang sf, if hindi nyo gustong magpay kaagad, maaaring pumili nalang ng ibang courier.'
        },
        {
            id: 'pickup',
            name: '4. PICK-UP',
            description: (
                <>
                    May SHOP/STORE po tayo para sa mga gustong mag-walk-in o tumingin ng unit in person.<br />
                    Location: Batasan Hills, Quezon City, Metro Manila<br />
                    WALK-IN HOURS: 12PM – 9PM only<br />
                    Pakisearch sa Google Maps: KITANG AYA PHONESHOP – BATASAN<br />
                    or click this link for directions:<br />
                    <a
                        href="https://maps.app.goo.gl/uCZ2JbWZAKPC9xNW6"
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: 'var(--brand-green)', textDecoration: 'underline', wordBreak: 'break-all' }}
                    >
                        https://maps.app.goo.gl/uCZ2JbWZAKPC9xNW6
                    </a>
                </>
            )
        },
    ];

    const renderCourierForm = () => {
        switch (selectedCourier) {
            case 'lalamove':
                return (
                    <div className={styles.formContent}>
                        <p className={styles.instructionText}>Para sa next step, pakisend po ang details ka-kitang:</p>

                        <InputField label="✅ FULL NAME" name="fullName" value={formData.fullName} onChange={handleChange} />
                        <InputField label="✅ CONTACT NUMBER" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
                        <InputField label="✅ Address na searchable sa Lalamove map" name="lalamoveAddress" value={formData.lalamoveAddress} onChange={handleChange} />

                        <div className={styles.inputGroup}>
                            <label className={styles.inputLabel}>✅ Pin Exact Location on Map</label>
                            <LocationPicker
                                initialPosition={formData.lalamoveCoordinates}
                                onLocationSelect={(coords) => setFormData(prev => ({ ...prev, lalamoveCoordinates: coords }))}
                            />
                            {formData.lalamoveCoordinates ? (
                                <span style={{ fontSize: '0.8rem', color: '#4CAF50' }}>
                                    Selected: {formData.lalamoveCoordinates.lat.toFixed(5)}, {formData.lalamoveCoordinates.lng.toFixed(5)}
                                </span>
                            ) : (
                                <span style={{ fontSize: '0.8rem', color: '#ff9800' }}>Please tap on the map to pin your location.</span>
                            )}
                        </div>

                        <div className={styles.reminders}>
                            <p>📌 Sagot po ng customer ang delivery fee, dahil sobrang mura na po ang prices ng units natin.</p>
                            <br />
                            <p>⚠ IMPORTANT REMINDERS:</p>
                            <ul>
                                <li>• Yung address na ibibigay nyo po ay dapat exact sa map, dahil iyon ang sinusundan ng Lalamove riders.</li>
                                <li>• Mangyari lamang na mag-send ng screenshot ng location para walang palya sa delivery.</li>
                            </ul>
                            <br />
                            <p>⏰ Cut-off time: 10:00PM</p>
                            <p>Kapag umabot kayo sa cut-off today, maisasama sa next shipment batch bukas.</p>
                            <p>Kapag lumampas, pasok po sa next batch (within 48 hours).</p>
                            <br />
                            <p>🕒 Booking time: 2:00PM – 9:00PM</p>
                            <p>Puwede mag-vary ang oras dahil first order, first shipment tayo.</p>
                        </div>
                    </div>
                );
            case 'lbc':
                return (
                    <div className={styles.formContent}>
                        <p className={styles.instructionText}>Para sa next step, pakisend po ang details ka-kitang:</p>

                        <div className={styles.inputGroup}>
                            <label className={styles.inputLabel}>✅ SEARCH & SELECT LBC BRANCH</label>
                            <BranchSelector
                                initialValue={formData.lbcCoordinates ? { label: formData.lbcBranch, ...formData.lbcCoordinates } : null}
                                onBranchSelect={(branch) => {
                                    if (branch) {
                                        setFormData(prev => ({
                                            ...prev,
                                            lbcBranch: branch.label,
                                            lbcCoordinates: { lat: branch.lat, lng: branch.lng }
                                        }));
                                    } else {
                                        setFormData(prev => ({ ...prev, lbcBranch: '', lbcCoordinates: null }));
                                    }
                                }}
                            />
                        </div>

                        <InputField label="✅ FULL NAME" name="fullName" value={formData.fullName} onChange={handleChange} />
                        <InputField label="✅ CONTACT NUMBER" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />

                        <div className={styles.reminders}>
                            <p>📌 Sagot po ng customer ang shipping fee, dahil mura na po ang items natin ka-kitang.</p>
                            <br />
                            <p>⚠ IMPORTANT REMINDER:</p>
                            <p>Para sa LBC orders, dapat pareho ang name na ilalagay dito at ang name na nasa valid ID.</p>
                            <p>Chine-check po yan sa branch bago i-release ang package.</p>
                            <p>Kung 18 years old below, pangalan po ng guardian na may valid ID ang gagamitin para iwas problema sa pag-claim.</p>
                        </div>
                    </div>
                );
            case 'jnt':
                return (
                    <div className={styles.formContent}>
                        <p className={styles.instructionText}>Para sa next step, pakisend po ang complete delivery details ka-kitang:</p>

                        <InputField label="✅ NAME" name="fullName" value={formData.fullName} onChange={handleChange} />
                        <InputField label="✅ CONTACT NUMBER" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
                        <InputField label="✅ HOUSE NUMBER" name="houseNumber" value={formData.houseNumber} onChange={handleChange} />
                        <InputField label="✅ STREET / PUROK" name="street" value={formData.street} onChange={handleChange} />
                        <InputField label="✅ BARANGAY" name="barangay" value={formData.barangay} onChange={handleChange} />
                        <InputField label="✅ CITY" name="city" value={formData.city} onChange={handleChange} />
                        <InputField label="✅ PROVINCE" name="province" value={formData.province} onChange={handleChange} />
                        <InputField label="✅ LANDMARK (kilalang lugar malapit sa inyo para madaling mahanap)" name="landmark" value={formData.landmark} onChange={handleChange} />

                        <div className={styles.reminders}>
                            <p>📌 Sagot po ng customer ang shipping fee, ka-kitang.</p>
                            <p>Kailangan po mabayaran muna ang shipping fee bago namin ma-ship.</p>
                            <p>Pag nasend na ang SF at na-book na, wala nang sisingilin ang rider pagdating ng package sa inyo.</p>
                            <br />
                            <p>⏰ 10:00 PM CUT-OFF TIME</p>
                            <p>Kapag umabot sa cut-off today, maisasama sa next shipment batch bukas.</p>
                            <p>Kapag lumampas, next batch within 48 hours.</p>
                            <br />
                            <p>⚠ IMPORTANT:</p>
                            <p>– Dapat tama at kumpleto ang address para hindi ma-return ang item.</p>
                            <p>– Kung mali ang address at bumalik ang parcel, may extra shipping fee para maipadala ulit.</p>
                        </div>
                    </div>
                );
            case 'pickup':
                return (
                    <div className={styles.formContent}>
                        <p className={styles.instructionText}>Para po sa pickup, kindly fill up this form:</p>

                        <InputField label="FULL NAME" name="fullName" value={formData.fullName} onChange={handleChange} />
                        <InputField label="CONTACT NUMBER" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
                        <InputField label="POSSIBLE PICKUP TIME SCHEDULE" name="pickupSchedule" value={formData.pickupSchedule} onChange={handleChange} />
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className={styles.container}>
            {useSearchParams().get('error') === 'missing_courier' && (
                <div style={{ backgroundColor: '#ff444420', border: '1px solid #ff4444', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', color: '#ff4444' }}>
                    ⚠ Please select and save a <strong>Courier Preference</strong> before purchasing.
                </div>
            )}
            <h2 className={styles.sectionTitle}>Shipping Preferences</h2>

            <p style={{ marginBottom: '1.5rem', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                Ito lamang ang available COURIER natin, limited lamang ang pwedeng pagdalahan ng product natin dahil sensitive at takaw mata po ang GADGETS, kaya more on safety and security po ang ating kinoconsider sa OPTIONS ng courier.
            </p>

            <div className={styles.courierGrid}>
                {couriers.map(courier => (
                    <div
                        key={courier.id}
                        className={`${styles.courierCard} ${selectedCourier === courier.id ? styles.selected : ''}`}
                        onClick={() => setSelectedCourier(courier.id)}
                    >
                        <span className={styles.courierName}>{courier.name}</span>
                        <p className={styles.courierDescription}>{courier.description}</p>
                        {selectedCourier === courier.id && <span className={styles.checkMark}>✓</span>}
                    </div>
                ))}
            </div>

            <div className={styles.formArea}>
                {selectedCourier ? (
                    <div style={{ width: '100%' }}>
                        {renderCourierForm()}

                        <div style={{ marginTop: '1.5rem', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
                            <p style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>📑 Terms & Conditions:</p>
                            <a
                                href="https://drive.google.com/file/d/1biVzLeoLbPbtP6BYgCHx0muDPukDu2WB/view?usp=sharing"
                                target="_blank"
                                style={{ color: 'var(--brand-green)', textDecoration: 'underline', wordBreak: 'break-all' }}
                            >
                                https://drive.google.com/file/d/1biVzLeoLbPbtP6BYgCHx0muDPukDu2WB/view?usp=sharing
                            </a>
                        </div>
                    </div>
                ) : (
                    <div className={styles.placeholderText}>
                        Please select a courier to view shipping details.
                    </div>
                )}
            </div>

            <div style={{ marginTop: '1.5rem', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Mangyare lamang na basahin ang aming TERMS AND CONDITION bago magorder: <a href="https://drive.google.com/file/d/1biVzLeoLbPbtP6BYgCHx0muDPukDu2WB/view?usp=sharing" target="_blank" style={{ color: 'var(--brand-green)', textDecoration: 'underline' }}>Click here</a>
            </div>

            {/* Save Button */}
            {selectedCourier && (
                <div style={{ marginTop: '1.5rem' }}>
                    <div style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                            type="checkbox"
                            id="confirmDetails"
                            checked={formData.isConfirmed || false}
                            onChange={(e) => setFormData(prev => ({ ...prev, isConfirmed: e.target.checked }))}
                            style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                        />
                        <label htmlFor="confirmDetails" style={{ cursor: 'pointer', fontSize: '0.95rem' }}>
                            I confirm that the details entered above are correct.
                        </label>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                        {statusMessage && <span style={{ marginRight: '1rem', fontWeight: 'bold', color: 'var(--brand-green)' }}>{statusMessage}</span>}
                        <Button
                            onClick={handleSave}
                            disabled={isPending || !formData.isConfirmed}
                            style={{ opacity: (!formData.isConfirmed && !isPending) ? 0.6 : 1, cursor: (!formData.isConfirmed && !isPending) ? 'not-allowed' : 'pointer' }}
                        >
                            {isPending ? 'Saving...' : 'Save Preference'}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

function InputField({ label, name, value, onChange }) {
    return (
        <div className={styles.inputGroup}>
            <label className={styles.inputLabel}>{label}</label>
            <input
                type="text"
                name={name}
                value={value}
                onChange={onChange}
                className={styles.input}
            />
        </div>
    );
}
