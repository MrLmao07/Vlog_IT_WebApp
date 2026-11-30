import { useState } from 'react'
import './SignUp.css'
import Sections from "./input/input.jsx"
import img_lock from "../../assets/signup/lock.svg"
import img_mail from "../../assets/signup/mail.svg"
import img_person from "../../assets/signup/persoana.svg"
import img_phone from "../../assets/signup/phone.svg"
import logo from "../../assets/logo.svg"

export default function SignUpPage() {

    const [rememberName, setRememberName] = useState()
    const [rememberPhone, setRememberPhone] = useState()
    const [menuOpen, setMenuOpen] = useState(false)

    const server = 'http://localhost:6969';
    async function handlesignUp(nume, parola) {
        const vbl = await fetch(server + '/user-post', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: nume,
                parola: parola,
            }),
        });
    }

    return(
        <div className="page-container">
            <div className="Navbar">
                <div className="logo">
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
                    <p>Search</p>
                    <p>Login</p>
                    <p>Register</p>
                </div>
            </div>

            <div className="Signup-container">
                <div className="title-wrapper">
                    <p>Pregatit sa devii influencer IT?</p>
                </div>
                <div className="inputs-wrapper">
                    <Sections text={'Full name'} image={img_person} setThing={setRememberName}></Sections>
                    <Sections text={'Telephone'} image={img_phone} setThing={setRememberPhone}></Sections>
                    <Sections text={'E-mail'} image={img_mail}></Sections>
                    <Sections text={'Password'} image={img_lock}></Sections>
                    <Sections text={'Confirm Password'} image={img_lock}></Sections>
                </div>
                <div className="button-wrapper">
                    <button onClick={() => {
                        console.log(rememberName, ">>>", rememberPhone);
                    }}
                    >
                        Sign up</button>
                </div>
            </div>
        </div>
    )
}