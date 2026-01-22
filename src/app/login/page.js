'use client';

import { loginAction } from '../actions'; // We will create this
import Button from '@/components/Button';
import Input from '@/components/Input';
import Link from 'next/link';
import styles from './page.module.css';

export default function LoginPage() {
    return (
        <main className={styles.container}>
            <h1 className={styles.title}>Welcome Back</h1>

            <form action={loginAction} className={styles.form}>
                <Input name="email" label="Email" type="email" required />
                <Input name="password" label="Password" type="password" required />

                <Button type="submit">Sign In</Button>
            </form>

            <p className={styles.linkText}>
                New here? <Link href="/register" className={styles.link}>Create Account</Link>
            </p>
        </main>
    );
}
