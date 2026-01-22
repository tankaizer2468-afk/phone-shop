
import { getPhoneById } from '../../../../lib/store';
import CheckoutForm from './CheckoutForm';
import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';

export default async function BuyPage({ params }) {
    const { id } = await params;
    const phone = await getPhoneById(id);

    if (!phone) {
        notFound();
    }

    const session = (await cookies()).get('session');
    if (!session) {
        redirect('/login');
    }

    const sessionUser = JSON.parse(session.value);

    // Check if user has selected a courier
    if (!sessionUser.profileData || !sessionUser.profileData.courier) {
        // Redirect to profile with a query param to maybe show a message
        redirect('/profile?error=missing_courier');
    }

    return <CheckoutForm phone={phone} user={sessionUser} />;
}
