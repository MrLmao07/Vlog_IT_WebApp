import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Homepage.css'

import logo from "../../assets/logo.svg"
import lupa from "../../assets/lupa.svg"
import insta from "../../assets/socials/instagram.svg"
import facebook from "../../assets/socials/facebook.svg"
import yt from "../../assets/socials/yt.svg"
import twitch from "../../assets/socials/twitch.svg"
import logo_mare from "../../assets/logo_mare.svg"
import vlogs_word from "../../assets/vlogs_word.svg"

export default function Homepage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => localStorage.getItem('isLoggedIn') === 'true' && Boolean(localStorage.getItem('token'))
  )

  const [navSearchOpen, setNavSearchOpen] = useState(false)
  const [navSearchQuery, setNavSearchQuery] = useState('')
  const [navSuggestionsOpen, setNavSuggestionsOpen] = useState(false)
  const [allVlogs, setAllVlogs] = useState([])
  const navSearchRef = useRef(null)

  const navigate = useNavigate()
  const server = 'http://localhost:6969';

  useEffect(() => {
    if (!isLoggedIn || !navSearchOpen || allVlogs.length > 0) {
      return;
    }

    async function fetchVlogsForSuggestions() {
      try {
        const response = await fetch(server + '/vlogs');
        const data = await response.json();
        if (response.ok && data.vlogs) {
          setAllVlogs(data.vlogs);
        }
      } catch (error) {
        console.error(error);
      }
    }

    fetchVlogsForSuggestions();
  }, [isLoggedIn, navSearchOpen, allVlogs.length]);

  useEffect(() => {
    if (!navSearchOpen) {
      return;
    }

    function handleClickOutsideSearch(e) {
      if (navSearchRef.current && !navSearchRef.current.contains(e.target)) {
        setNavSuggestionsOpen(false);
        setNavSearchOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutsideSearch);
    return () => {
      document.removeEventListener('mousedown', handleClickOutsideSearch);
    };
  }, [navSearchOpen]);

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    setNavSearchOpen(false);
    setMenuOpen(false);
    window.location.reload();
  }

  function handleSearchClick() {
    if (!isLoggedIn) {
      setMenuOpen(false);
      navigate('/signin');
      return;
    }

    setNavSearchOpen(true);
    setNavSuggestionsOpen(true);
  }

  function handleExecuteSearch() {
    const trimmed = navSearchQuery.trim();
    setNavSuggestionsOpen(false);
    setNavSearchOpen(false);
    setMenuOpen(false);

    if (trimmed) {
      navigate('/vlogs?search=' + encodeURIComponent(trimmed));
    } else {
      navigate('/vlogs');
    }
  }

  function getTitleSuggestions() {
    const query = navSearchQuery.trim().toLowerCase();
    if (!query) {
      return [];
    }

    const suggestions = [];
    for (let i = 0; i < allVlogs.length; i++) {
      const title = allVlogs[i].title || '';
      if (title.toLowerCase().includes(query)) {
        suggestions.push(allVlogs[i]);
      }
    }
    return suggestions;
  }

  const titleSuggestions = getTitleSuggestions();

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
              {isLoggedIn && navSearchOpen ? (
                <div className="nav-search-wrapper" ref={navSearchRef}>
                  <div className="nav-search-bar">
                    <input
                      type="text"
                      className="nav-search-input"
                      value={navSearchQuery}
                      placeholder="Search"
                      autoFocus
                      onFocus={() => setNavSuggestionsOpen(true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleExecuteSearch();
                        } else if (e.key === 'Escape') {
                          setNavSuggestionsOpen(false);
                          setNavSearchOpen(false);
                        }
                      }}
                      onChange={(e) => {
                        setNavSearchQuery(e.target.value);
                        setNavSuggestionsOpen(true);
                      }}
                    />
                    <img
                      src={lupa}
                      alt="search"
                      className="nav-search-icon"
                      onClick={handleExecuteSearch}
                    />
                  </div>

                  {navSuggestionsOpen && titleSuggestions.length > 0 && (
                    <div className="nav-search-suggestions">
                      {titleSuggestions.map((item) => (
                        <div
                          className="nav-suggestion-item"
                          key={item._id}
                          onClick={() => {
                            setNavSearchQuery(item.title);
                            setNavSuggestionsOpen(false);
                          }}
                        >
                          {item.title}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <p onClick={handleSearchClick}>Search</p>
              )}
              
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
            <div className="center-logo" onClick={() => {navigate('/vlogs');}}>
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