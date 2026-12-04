import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './PostVlog.css';

import logo from "../../assets/logo.svg";
import agrafa from "../../assets/agrafa.svg";
import x from "../../assets/X.svg";

export default function PostVlog() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [videoName, setVideoName] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const fileInputRef = useRef(null);
    const navigate = useNavigate();
    const server = 'http://localhost:6969';

    function clearSessionAndRedirect() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        navigate('/signin');
    }

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        setMenuOpen(false);
        navigate('/');
        window.location.reload();
    }

    function openFileExplorer() {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    }

    function handleFileChange(e) {
        const file = e.target.files[0];
        if (!file) {
            return;
        }

        if (!file.type || !file.type.startsWith('video/')) {
            alert("Te rog să selectezi un fișier video valid (ex: .mp4, .mov, .webm)!");
            return;
        }

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
    }

    async function handlePostVlog() {
        if (!selectedFile) {
            alert("Te rog să selectezi un videoclip din calculator!");
            openFileExplorer();
            return;
        }

        if (!videoName.trim()) {
            alert("Te rog să completezi numele videoclipului!");
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        const formData = new FormData();
        formData.append('video', selectedFile);
        formData.append('title', videoName.trim());
        formData.append('description', description.trim());
        formData.append('tags', tags.trim());

        setIsUploading(true);

        try {
            const response = await fetch(server + '/vlogs', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + token
                },
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                alert(data.error || "Eroare la postarea vlogului.");
                return;
            }

            if (previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }

            alert(data.message || "Vlog postat cu succes!");
            navigate('/profile');
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul. Verifică dacă backend-ul rulează pe portul 6969.");
        } finally {
            setIsUploading(false);
        }
    }

    return (
        <div className="post-vlog-page-container">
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

                <div className={`post-vlog-options ${menuOpen ? 'open' : ''}`}>
                    <p onClick={() => { setMenuOpen(false); navigate('/vlogs'); }}>Search</p>
                    <p onClick={() => { setMenuOpen(false); navigate('/profile'); }}>Profil</p>
                    <p onClick={handleLogout}>Logout</p>
                </div>
            </div>

            <div className="PostVlog-container">
                <img src={x} alt="close" className="close-post-btn" onClick={() => navigate('/profile')} />

                <input type="file" accept="video/*" ref={fileInputRef}
                    onChange={handleFileChange} style={{ display: 'none' }} />

                <div className="upload-box" onClick={() => { if (!selectedFile) { openFileExplorer(); } }}>
                    {!selectedFile && (
                        <button type="button" className="upload-video-btn"
                            onClick={(e) => { e.stopPropagation(); openFileExplorer(); }}>
                            <img src={agrafa} alt="agrafa" />
                            <span>Upload video</span>
                        </button>
                    )}

                    {selectedFile && (
                        <div className="upload-preview-wrapper">
                            <video src={previewUrl} controls className="upload-preview-video" />
                            <p className="selected-file-name">{selectedFile.name}</p>
                            <button type="button" className="upload-video-btn" onClick={openFileExplorer}>
                                Change video
                            </button>
                        </div>
                    )}
                </div>

                <div className="post-form-side">
                    <div className="post-inputs-list">
                        <div className="post-underline-field">
                            <span>Video name:</span>
                            <input type="text" value={videoName} onChange={(e) => setVideoName(e.target.value)} />
                        </div>

                        <div className="post-underline-field">
                            <span>Description:</span>
                            <input type="text" value={description} onChange={(e) => setDescription(e.target.value)} />
                        </div>

                        <div className="post-underline-field">
                            <span>Tags:</span>
                            <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} />
                        </div>
                    </div>

                    <div className="post-submit-wrapper">
                        <button className="post-vlog-submit-btn" onClick={handlePostVlog} disabled={isUploading}>
                            {isUploading ? 'Uploading...' : 'Post vlog'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}