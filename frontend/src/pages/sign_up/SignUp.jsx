import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SignUp.css'
import Sections from "./input/input.jsx"

import img_lock from "../../assets/signup/lock.svg"
import img_mail from "../../assets/signup/mail.svg"
import img_person from "../../assets/signup/persoana.svg"
import img_phone from "../../assets/signup/phone.svg"
import logo from "../../assets/logo.svg"

export default function SignUpPage() {

    const [rememberName, setRememberName] = useState('')
    const [rememberPhone, setRememberPhone] = useState('')
    const [rememberEmail, setRememberEmail] = useState('')
    const [rememberPassword, setRememberPassword] = useState('')
    const [rememberConfirmPassword, setRememberConfirmPassword] = useState('')
    const [menuOpen, setMenuOpen] = useState(false)

    const navigate = useNavigate()
    const server = 'http://localhost:6969';

    async function handlesignUp(nume, telefon, email, parola, confirmParola) {
        if (!nume.trim() || !telefon.trim() || !email.trim() || !parola.trim() || !confirmParola.trim()) {
            alert("Te rog să completezi toate câmpurile!");
            return;
        }

        if (!/^\d+$/.test(telefon.trim())) {
            alert("Numărul de telefon trebuie să conțină doar cifre!");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            alert("Te rog să introduci o adresă de e-mail validă (ex: nume@domeniu.ro)!");
            return;
        }

        if (parola !== confirmParola) {
            alert("Parolele nu coincid!");
            return;
        }

        try {
            const vbl = await fetch(server + '/user-post', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    name: nume.trim(),
                    telephone: telefon.trim(),
                    email: email.trim(),
                    password: parola,
                }),
            });

            const data = await vbl.json().catch(() => null);

            if (vbl.ok) {
                if (data?.token) {
                    localStorage.setItem('token', data.token);
                }
                if (data?.user) {
                    localStorage.setItem('user', JSON.stringify(data.user));
                }
                localStorage.setItem('isLoggedIn', 'true');
                alert(data?.message || "Cont creat cu succes!");
                navigate('/');
            } else {
                alert(data?.error || "Eroare la trimiterea datelor către server.");
            }
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul. Verifică dacă backend-ul rulează pe portul 6969.");
        }
    }

    return(
        <div className="auth-page-container">
            <div className="Navbar">
                <div className="logo" onClick={() => navigate('/')}>
                    <p>Vlog</p>
                    <img src={logo} alt="app_logo"/>
                </div>

                <div 
                    className={`hamburger ${menuOpen ? 'open' : ''}`} 
                    onClick={() => setMenuOpen(!menuOpen)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                <div className={`options ${menuOpen ? 'open' : ''}`}>
                    <p onClick={() => { setMenuOpen(false); navigate('/signin'); }}>Search</p>
                    <p onClick={() => { setMenuOpen(false); navigate('/signin'); }}>Login</p>
                    <p onClick={() => { setMenuOpen(false); navigate('/signup'); }}>Register</p>
                </div>
            </div>

            <div className="Signup-container">
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>
                <div className="inputs-wrapper">
                    <Sections text={'Full name'} image={img_person} setThing={setRememberName}></Sections>
                    <Sections text={'Telephone'} image={img_phone} setThing={setRememberPhone}></Sections>
                    <Sections text={'E-mail'} image={img_mail} setThing={setRememberEmail}></Sections>
                    <Sections text={'Password'} image={img_lock} setThing={setRememberPassword} type="password"></Sections>
                    <Sections text={'Confirm Password'} image={img_lock} setThing={setRememberConfirmPassword} type="password"></Sections>
                </div>
                <div className="button-wrapper">
                    <button onClick={() => {
                        handlesignUp(rememberName, rememberPhone, rememberEmail, rememberPassword, rememberConfirmPassword);
                    }}
                    >
                        Sign up</button>
                </div>
            </div>
        </div>
    )
}