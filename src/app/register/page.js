'use client';

import { registerAction } from '../actions';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Link from 'next/link';
import styles from '../login/page.module.css'; // Reuse login styles

export default function RegisterPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Create Account</h1>

            <form action={registerAction} className={styles.form}>
                <Input name="name" label="Full Name" required />
                <Input name="email" label="Email" type="email" required />
                <Input name="password" label="Password" type="password" required />

                <Button type="submit">Register</Button>
            </form>

            <p className={styles.linkText}>
                Already have an account? <Link href="/login" className={styles.link}>Sign In</Link>
            </p>
        </main>
    );
}
