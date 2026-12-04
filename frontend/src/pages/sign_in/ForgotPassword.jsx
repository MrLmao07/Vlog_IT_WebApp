import { useState } from 'react'
import './SignIn.css'
import Sections from "./input/input.jsx"

import img_lock from "../../assets/signup/lock.svg"
import img_mail from "../../assets/signup/mail.svg"

export default function ForgotPassword({ onBack }) {
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');

    const server = 'http://localhost:6969';

    async function handleResetPassword() {
        if (!email.trim() || !newPassword.trim()) {
            alert("Te rog să completezi toate câmpurile!");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            alert("Te rog să introduci o adresă de e-mail validă (ex: nume@domeniu.ro)!");
            return;
        }

        try {
            const response = await fetch(server + '/user-reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    newPassword: newPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Nu s-a putut reseta parola!");
                return;
            }

            alert(data.message || "Parola a fost actualizată cu succes!");
            onBack();

        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    return (
        <div className="Forgot-container">
            <div className="forgot-text-wrapper">
                <p>Forgot Password</p>
            </div>

            <div className="forgot-input-wrapper">
                <Sections text={'E-mail'} image={img_mail} setThing={setEmail}></Sections>
                <Sections text={'New Password'} image={img_lock} setThing={setNewPassword} type="password"></Sections>
            </div>

            <div className="forgot-button-wrapper">
                <button onClick={handleResetPassword}>
                    Reset Password
                </button>
            </div>
        </div>
    )
}