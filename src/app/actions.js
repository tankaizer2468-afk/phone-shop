'use server'

import { addPhone, markAsSold, updatePhone, deletePhone, createUser, getUserByEmail } from '@/lib/store';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';

// REGISTER
export async function registerAction(formData) {
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');

    const existing = await getUserByEmail(email);
    if (existing) {
        // Handle error (for now just redirect to login)
        redirect('/login');
    }

    const newUser = await createUser({ name, email, password });

    // Create session (simple cookie)
    (await cookies()).set('session', JSON.stringify({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }), { httpOnly: true });

    redirect('/profile');
}

// LOGIN
export async function loginAction(formData) {
    const email = formData.get('email');
    const password = formData.get('password');

    const user = await getUserByEmail(email);

    if (user && user.password === password) {
        (await cookies()).set('session', JSON.stringify({ id: user.id, name: user.name, email: user.email, role: user.role }), { httpOnly: true });
        redirect('/profile');
    } else {
        // Invalid credentials (reload for now)
        redirect('/login');
    }
}

// LOGOUT
export async function logoutAction() {
    (await cookies()).delete('session');
    redirect('/login');
}

export async function updateProfileAction(prevState, formData) {
    const sessionCookie = (await cookies()).get('session');
    if (!sessionCookie) return { message: 'Not authenticated' };

    const user = JSON.parse(sessionCookie.value);

    // Extract everything from formData (client passes a JSON string for complex objects or individual fields)
    // Since ProfileForm has many fields, we can reconstruct the preferences object.

    // Simplification: We'll accept a raw object if we were calling it directly, 
    // but since we might use form action, let's parse individual fields.
    // actually, let's assume the client sends the whole state as a JSON string in a hidden field 'profileData'
    // OR we iterate over everything.

    // Let's rely on the client component explicitly passing the data structure.
    // Wait, Server Actions can take plain objects if called directly from JS (not <form action>).
    // Let's define this to take `userId` and `data`.
}

// Rewriting updateProfileAction to be callable from client event handler
export async function saveProfilePreferences(userId, preferences) {
    const { updateUser, restoreUser } = await import('@/lib/store');

    let updatedUser = await updateUser(userId, {
        name: preferences.fullName,
        profileData: preferences
    });

    // If user not found (server restart?), try to restore from session
    if (!updatedUser) {
        const sessionCookie = (await cookies()).get('session');
        if (sessionCookie) {
            const sessionUser = JSON.parse(sessionCookie.value);
            if (sessionUser.id === userId) {
                // Restore user to store with new data
                updatedUser = await restoreUser({
                    ...sessionUser,
                    name: preferences.fullName,
                    profileData: preferences
                });
            }
        }
    }

    if (updatedUser) {
        // Update session
        (await cookies()).set('session', JSON.stringify({
            id: updatedUser.id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            profileData: updatedUser.profileData
        }), { httpOnly: true });

        revalidatePath('/profile');
        return { success: true };
    }
    return { success: false };
}

export async function createPhoneAction(formData) {
    const type = formData.get('type');

    const phone = {
        type,
        name: formData.get('name'),
        price: Number(formData.get('price')),
        color: formData.get('color'),
        issues: formData.get('issues'),
        storage: formData.get('storage'),
        description: formData.get('description'),
        imageUrl: formData.get('imageUrl'),
    };

    if (type === 'android') {
        phone.ram = formData.get('ram');
    } else if (type === 'ios') {
        phone.batteryHealth = formData.get('batteryHealth');
    }

    await addPhone(phone);
    revalidatePath('/');
    redirect('/');
}

export async function buyPhoneAction(phoneId, userId, phoneDetails, paymentDetails, shippingDetails) {
    const { markAsSold, createOrder } = await import('@/lib/store');

    // Mark phone as sold
    await markAsSold(phoneId);

    // Create order record
    if (userId && phoneDetails) {
        await createOrder({
            userId: userId,
            itemName: phoneDetails.name,
            total: phoneDetails.price,
            status: 'pending',
            phoneId: phoneId,
            paymentDetails: paymentDetails || {},
            shippingDetails: shippingDetails || {}
        });
    }

    revalidatePath(`/phone/${phoneId}`);
    revalidatePath('/profile');
}

export async function updatePhoneAction(formData) {
    const id = formData.get('id');
    const type = formData.get('type');

    const updates = {
        name: formData.get('name'),
        price: Number(formData.get('price')),
        color: formData.get('color'),
        issues: formData.get('issues'),
        storage: formData.get('storage'),
        description: formData.get('description'),
        imageUrl: formData.get('imageUrl'),
    };

    if (type === 'android') {
        updates.ram = formData.get('ram');
    } else if (type === 'ios') {
        updates.batteryHealth = formData.get('batteryHealth');
    }

    await updatePhone(id, updates);
    revalidatePath('/');
    revalidatePath(`/phone/${id}`);
    redirect(`/phone/${id}`);
}

export async function deletePhoneAction(formData) {
    const id = formData.get('id');
    await deletePhone(id);
    revalidatePath('/');
    redirect('/');
}

export async function updateOrderStatusAction(orderId, status, trackingNumber) {
    const { updateOrder } = await import('@/lib/store');
    await updateOrder(orderId, { status, trackingNumber });
    revalidatePath('/admin/orders');
    revalidatePath('/profile');
}

export async function uploadFileAction(formData) {
    const file = formData.get('file');

    if (!file) {
        return { success: false, error: 'No file uploaded' };
    }

    const { writeFile, mkdir } = await import('fs/promises');
    const path = await import('path');

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create unique filename
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    // Sanitize filename
    const safeName = file.name.replace(/[^a-z0-9.]/gi, '_').toLowerCase();
    const filename = uniqueSuffix + '-' + safeName;

    // Ensure directory exists
    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    try {
        await mkdir(uploadDir, { recursive: true });
    } catch (e) {
        // ignore if exists
    }

    const filepath = path.join(uploadDir, filename);

    try {
        await writeFile(filepath, buffer);
        console.log(`Saved file to ${filepath}`);
        return { success: true, url: `/uploads/${filename}` };
    } catch (error) {
        console.error('Error saving file:', error);
        return { success: false, error: 'Failed to save file' };
    }
}

export async function createBulkPhonesAction(phones) {
    const { addPhone } = await import('@/lib/store');

    try {
        let count = 0;
        for (const phone of phones) {
            await addPhone(phone);
            count++;
        }
        revalidatePath('/');
        return { success: true, count };
    } catch (error) {
        console.error('Bulk Create Error:', error);
        return { success: false, error: 'Failed to create bulk listings' };
    }
}
