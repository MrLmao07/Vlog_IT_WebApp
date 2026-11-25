import { useState } from 'react'
import './SignUp.css'

export default function SignUpPage() {

    const [rememberName, setRememberName] = useState()
    const [remmemberPhone, setRememberPhone] = useState()

    const server = 'http://localhost:6969';
    async function handlesignUp(nume, parola) {
        const vbl = await fetch(server + '/user-post', {
            method: 'POST',
            body: {
                name: nume,
                parola: parola,
            },
        });
    }

    return(<div className="Signup-container"></div>)
}