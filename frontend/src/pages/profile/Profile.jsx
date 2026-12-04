import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

import logo from "../../assets/logo.svg";
import filter from "../../assets/filter.svg";

export default function Profile() {
    let initialUser = {};
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        initialUser = JSON.parse(savedUser);
    }

    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(initialUser);
    const [vlogs, setVlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openVlogMenuId, setOpenVlogMenuId] = useState(null);

    const [editingVlog, setEditingVlog] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editTags, setEditTags] = useState('');

    const navigate = useNavigate();
    const server = 'http://localhost:6969';

    function clearSessionAndRedirect() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        navigate('/signin');
    }

    useEffect(() => {
        async function fetchProfileData() {
            const token = localStorage.getItem('token');
            if (!token) {
                clearSessionAndRedirect();
                return;
            }

            try {
                const response = await fetch(server + '/user-profile', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    }
                });

                const data = await response.json();

                if (!response.ok) {
                    if (response.status === 401) {
                        clearSessionAndRedirect();
                    }
                    return;
                }

                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
                if (data.vlogs) {
                    setVlogs(data.vlogs);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchProfileData();
    }, [navigate]);

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        setMenuOpen(false);
        navigate('/');
        window.location.reload();
    }

    function toggleVlogMenu(vlogId) {
        if (openVlogMenuId === vlogId) {
            setOpenVlogMenuId(null);
        } else {
            setOpenVlogMenuId(vlogId);
        }
    }

    function startEditVlog(vlog) {
        setOpenVlogMenuId(null);
        setEditingVlog(vlog);
        setEditTitle(vlog.title);
        setEditDescription(vlog.description || '');
        if (vlog.tags && vlog.tags.length > 0) {
            setEditTags(vlog.tags.join(', '));
        } else {
            setEditTags('');
        }
    }

    async function handleSaveEdit() {
        if (!editTitle.trim()) {
            alert("Te rog să completezi numele videoclipului!");
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        try {
            const response = await fetch(server + '/vlogs/' + editingVlog._id, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({
                    title: editTitle.trim(),
                    description: editDescription.trim(),
                    tags: editTags.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                alert(data.error || "Nu s-a putut actualiza vlogul!");
                return;
            }

            const updatedList = [];
            for (let i = 0; i < vlogs.length; i++) {
                if (vlogs[i]._id === editingVlog._id) {
                    updatedList.push(data.vlog);
                } else {
                    updatedList.push(vlogs[i]);
                }
            }

            setVlogs(updatedList);
            setEditingVlog(null);
            alert(data.message || "Vlog actualizat cu succes!");
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    async function handleDeleteVlog(vlogId) {
        setOpenVlogMenuId(null);
        const confirmed = window.confirm("Sigur vrei să ștergi acest vlog?");
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        try {
            const response = await fetch(server + '/vlogs/' + vlogId, {
                method: 'DELETE',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                }
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                alert(data.error || "Nu s-a putut șterge vlogul!");
                return;
            }

            const remainingVlogs = [];
            for (let i = 0; i < vlogs.length; i++) {
                if (vlogs[i]._id !== vlogId) {
                    remainingVlogs.push(vlogs[i]);
                }
            }

            setVlogs(remainingVlogs);
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    let firstLetter = 'U';
    let userName = 'Utilizator';
    let subscribersCount = 0;

    if (user && user.name) {
        firstLetter = user.name.charAt(0).toUpperCase();
        userName = user.name;
    }
    if (user && user.subscribers) {
        subscribersCount = user.subscribers;
    }

    return (
        <div className="profile-page-container" onClick={() => setOpenVlogMenuId(null)}>
            <div className="Navbar">
                <div className="logo" onClick={() => navigate('/')}>
                    <p>Vlog</p>
                    <img src={logo} alt="app_logo" />
                </div>

                <div className={`hamburger ${menuOpen ? 'open' : ''}`} onClick={() => setMenuOpen(!menuOpen)}>
                    <span></span>
                    <span></span>
                    <span></span>
                </div>

                <div className={`profile-options ${menuOpen ? 'open' : ''}`}>
                    <p onClick={() => { setMenuOpen(false); navigate('/vlogs'); }}>Search</p>
                    <p onClick={() => { setMenuOpen(false); navigate('/profile'); }}>Profil</p>
                    <p onClick={handleLogout}>Logout</p>
                </div>
            </div>

            <div className="Profile-container">
                <div className="profile-header">
                    <div className="profile-user-section">
                        <div className="profile-avatar">
                            <span>{firstLetter}</span>
                        </div>

                        <div className="profile-details">
                            <div className="profile-name">
                                <h2>{userName}</h2>
                                {user.admin && <span className="admin-badge">ADMIN</span>}
                            </div>

                            <div className="profile-sub-row">
                                <p>Subscribers : {subscribersCount}</p>
                                <button className="profile-action-btn">
                                    Edit Profile
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="profile-divider"></div>

                <div className="profile-vlogs-section">
                    <div className="vlogs-section-header">
                        <button className="profile-action-btn" onClick={() => navigate('/post-vlog')}>
                            Create Post
                        </button>

                        <h3>My Vlogs</h3>

                        <button className="profile-action-btn filter-btn">
                            <img src={filter} alt="filter" />
                            <span>Filters</span>
                        </button>
                    </div>

                    {loading && (
                        <p className="profile-status-msg">Se încarcă vlogurile...</p>
                    )}

                    {!loading && (
                        <div className="profile-vlogs-grid">
                            {vlogs.map((vlog) => {
                                return (
                                    <div className="vlog-card" key={vlog._id}>
                                        <div className="vlog-thumbnail" onClick={() => navigate('/vlogs/' + vlog._id)}>
                                            <video src={vlog.videoUrl} preload="metadata" muted />
                                        </div>

                                        <div className="vlog-card-info">
                                            <div className="vlog-title-row">
                                                <p className="vlog-card-title" onClick={() => navigate('/vlogs/' + vlog._id)}>
                                                    {vlog.title}
                                                </p>

                                                <div className="vlog-dots-wrapper" onClick={(e) => e.stopPropagation()}>
                                                    <span className="vlog-dots-btn" onClick={() => toggleVlogMenu(vlog._id)}>
                                                        ⋮
                                                    </span>

                                                    {openVlogMenuId === vlog._id && (
                                                        <div className="vlog-dropdown-menu">
                                                            <button className="vlog-menu-item" onClick={() => startEditVlog(vlog)}>
                                                                Edit
                                                            </button>
                                                            <button className="vlog-menu-item delete"
                                                                onClick={() => handleDeleteVlog(vlog._id)}>
                                                                Delete
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="vlog-card-meta">
                                                ▶ {vlog.views || 0}
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {editingVlog && (
                <div className="edit-overlay" onClick={() => setEditingVlog(null)}>
                    <div className="edit-card" onClick={(e) => e.stopPropagation()}>
                        <h3>Editează vlogul</h3>

                        <div className="edit-inputs">
                            <label>Video name</label>
                            <input type="text" value={editTitle}
                                onChange={(e) => setEditTitle(e.target.value)} placeholder="Numele videoclipului" />

                            <label>Description</label>
                            <textarea rows="3" value={editDescription}
                                onChange={(e) => setEditDescription(e.target.value)} placeholder="Descrierea vlogului..." />

                            <label>Tags</label>
                            <input type="text" value={editTags}
                                onChange={(e) => setEditTags(e.target.value)} placeholder="ex: IT, React, Coding" />
                        </div>

                        <div className="edit-actions">
                            <button className="edit-save-btn" onClick={handleSaveEdit}>
                                Salvează
                            </button>
                            <button className="edit-cancel-btn" onClick={() => setEditingVlog(null)}>
                                Anulează
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}