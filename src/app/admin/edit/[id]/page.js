
import { getPhoneById } from '@/lib/store';
import PhoneForm from '@/components/PhoneForm';
import { updatePhoneAction } from '@/app/actions';
import styles from '../../add/page.module.css'; // Reuse add page styles

export default async function EditPhonePage({ params }) {
    const { id } = await params;
    const phone = await getPhoneById(id);

    if (!phone) {
        return <div>Phone not found</div>;
    }

    return (
        <main className={styles.main}>
            <div className={styles.container}>
                <h1 className={styles.title}>Edit Device</h1>
                <PhoneForm initialData={phone} action={updatePhoneAction} isEdit={true} />
            </div>
        </main>
    );
}
