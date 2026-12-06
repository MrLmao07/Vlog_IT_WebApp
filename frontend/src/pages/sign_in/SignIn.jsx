import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './SignIn.css'
import Sections from "./input/input.jsx"
import ForgotPassword from "./ForgotPassword.jsx"

import img_lock from "../../assets/signup/lock.svg"
import img_mail from "../../assets/signup/mail.svg"
import logo from "../../assets/logo.svg"

export default function SignInPage() {

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('')

    const [menuOpen, setMenuOpen] = useState(false)
    const [isForgotPassword, setIsForgotPassword] = useState(false);

    const navigate = useNavigate()
    const server = 'http://localhost:6969';

    async function handlesignIn(email, password) {
        if (!email.trim() || !password.trim()) {
            alert("Te rog să completezi toate câmpurile!");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
            alert("Te rog să introduci o adresă de e-mail validă (ex: nume@domeniu.ro)!");
            return;
        }

        try {
            const response = await fetch(server + '/user-login', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    email: email.trim(),
                    password: password,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.error || "Email sau parolă incorectă!");
                return;
            }

            alert("Te-ai conectat cu succes!")
            if (data?.token) {
              localStorage.setItem('token', data.token);
            }
            if (data?.user) {
              localStorage.setItem('user', JSON.stringify(data.user));
            }
            localStorage.setItem('isLoggedIn', 'true');
            navigate('/profile');

        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    return (
      <div className="login-page-container">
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
        
          <div className={`option ${menuOpen ? 'open' : ''}`}>
            <p onClick={() => { setMenuOpen(false); setIsForgotPassword(false); navigate('/signin'); window.location.reload();}}>Search</p>
            <p onClick={() => { setMenuOpen(false); setIsForgotPassword(false); navigate('/signin'); }}>Login</p>
            <p onClick={() => { setMenuOpen(false); navigate('/signup'); }}>Register</p>
          </div>
        </div>
        

        {isForgotPassword ? (
          <ForgotPassword onBack={() => setIsForgotPassword(false)} />
        ) :
        (
          <div className="Login-container">
            <div className="text-wrapper">
              <p>Bine ai revenit</p>
              <p>influencer IT!</p>
            </div>

            <div className="inputuri-wrapper">
                <Sections text={'E-mail'} image={img_mail} setThing={setEmail}></Sections>
                <Sections text={'Password'} image={img_lock} setThing={setPassword} type="password"></Sections>
            </div>

            <div className="button-wrapper">
              <button onClick={() => {
                  handlesignIn(email, password);
                }}>
                Log In
              </button>
            </div>

            <div className="additionals-wrapper">
              <p className="additional-link" onClick={() => setIsForgotPassword(true)}>Forgot password</p>
              <p>
                No account? Press here to{" "}
                <span className="additional-link" onClick={() => navigate('/signup')}>sign up</span>
                .
              </p>
            </div>
          </div>
        )}

      </div>
    )
}