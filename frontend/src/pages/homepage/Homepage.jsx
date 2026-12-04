import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Homepage.css'

import logo from "../../assets/logo.svg"
import insta from "../../assets/socials/instagram.svg"
import facebook from "../../assets/socials/facebook.svg"
import yt from "../../assets/socials/yt.svg"
import twitch from "../../assets/socials/twitch.svg"
import logo_mare from "../../assets/logo_mare.svg"
import vlogs_word from "../../assets/vlogs_word.svg"

export default function Homepage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true'
  )

  const navigate = useNavigate()
  const server = 'http://localhost:6969';

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setMenuOpen(false);
    window.location.reload();
  }

  return (
    <div className="homepage-container">
      <div className="Navbar">
          <div className="logo" onClick={() => {
            navigate('/');
            window.location.reload();
            }}>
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
      
          <div className={`optiuni ${menuOpen ? 'open' : ''}`}>
              <p>Search</p>
              
              {isLoggedIn ? (
                <>
                  <p onClick={() => { setMenuOpen(false); navigate('/profile'); }}>Profil</p>
                  <p onClick={handleLogout}>Logout</p>
                </>
              ) : (
                <>
                  <p onClick={() => { setMenuOpen(false); navigate('/signin'); }}>Login</p>
                  <p onClick={() => { setMenuOpen(false); navigate('/signup'); }}>Register</p>
                </>
              )}
          </div>
      </div>

      {isLoggedIn ? (
        <div className="Layout-container">
          <div className="center-logo-wrapper">
            <div className="center-logo">
              <img src={logo_mare} alt="logo mare"/>
              <img src={vlogs_word} alt="vlogs"/>
            </div>
          </div>

          <div className="ribbon-wrapper">
            <div className="ribbon">
              <p>Ai intrat în cont! Hatz cu vlog</p>
            </div>
          </div>

          <div className="socials-wrapper">
            <div className="socials">
              <a href="https://www.instagram.com/lsacbucuresti" target="_blank" rel="noopener noreferrer">
                <img src={insta} alt="instagram"/>
              </a>
              <a href="https://www.facebook.com/share/1BBs7S4nGs" target="_blank" rel="noopener noreferrer">
                <img src={facebook} alt="facebook"/>
              </a>
              <a href="https://www.youtube.com/@lsacbucuresti" target="_blank" rel="noopener noreferrer">
                <img src={yt} alt="youtube"/>
              </a>
              <a href="https://www.twitch.com/lsac" target="_blank" rel="noopener noreferrer">
                <img src={twitch} alt="twitch"/>
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="Layout-container">
          <div className="center-logo-wrapper">
            <div className="center-logo">
              <img src={logo_mare} alt="logo mare"/>
              <img src={vlogs_word} alt="vlogs"/>
            </div>
          </div>

          <div className="ribbon-wrapper">
            <div className="ribbon">
              <p>Bine ai venit la platforma de vloguri a departamentului de IT!</p>
            </div>
          </div>

          <div className="socials-wrapper">
            <div className="socials">
              <a href="https://www.instagram.com/lsacbucuresti" target="_blank" rel="noopener noreferrer">
                <img src={insta} alt="instagram"/>
              </a>
              <a href="https://www.facebook.com/share/1BBs7S4nGs" target="_blank" rel="noopener noreferrer">
                <img src={facebook} alt="facebook"/>
              </a>
              <a href="https://www.youtube.com/@lsacbucuresti" target="_blank" rel="noopener noreferrer">
                <img src={yt} alt="youtube"/>
              </a>
              <a href="https://www.twitch.com/lsac" target="_blank" rel="noopener noreferrer">
                <img src={twitch} alt="twitch"/>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}