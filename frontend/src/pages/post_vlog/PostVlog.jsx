import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './PostVlog.css';

import logo from "../../assets/logo.svg";
import agrafa from "../../assets/agrafa.svg";
import x from "../../assets/X.svg";

export default function PostVlog() {
    const [menuOpen, setMenuOpen] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [selectedThumbnail, setSelectedThumbnail] = useState(null);
    const [thumbnailPreviewUrl, setThumbnailPreviewUrl] = useState('');
    const [isDraggingVideo, setIsDraggingVideo] = useState(false);
    const [isDraggingThumbnail, setIsDraggingThumbnail] = useState(false);
    const [videoName, setVideoName] = useState('');
    const [description, setDescription] = useState('');
    const [tags, setTags] = useState('');
    const [isUploading, setIsUploading] = useState(false);

    const videoInputRef = useRef(null);
    const thumbnailInputRef = useRef(null);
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

    function openVideoExplorer() {
        if (videoInputRef.current) {
            videoInputRef.current.click();
        }
    }

    function openThumbnailExplorer() {
        if (thumbnailInputRef.current) {
            thumbnailInputRef.current.click();
        }
    }

    function processVideoFile(file) {
        if (!file) {
            return;
        }

        if (!file.type || !file.type.startsWith('video/')) {
            alert("Te rog să selectezi un fișier video valid (ex: .mp4, .mov, .webm)!");
            return;
        }

        setSelectedVideo(file);
    }

    function processThumbnailFile(file) {
        if (!file) {
            return;
        }

        if (!file.type || !file.type.startsWith('image/')) {
            alert("Te rog să selectezi o imagine validă pentru thumbnail (ex: .jpg, .png, .webp)!");
            return;
        }

        if (thumbnailPreviewUrl) {
            URL.revokeObjectURL(thumbnailPreviewUrl);
        }

        setSelectedThumbnail(file);
        setThumbnailPreviewUrl(URL.createObjectURL(file));
    }

    function handleVideoChange(e) {
        const file = e.target.files[0];
        processVideoFile(file);
    }

    function handleThumbnailChange(e) {
        const file = e.target.files[0];
        processThumbnailFile(file);
    }

    function handleVideoDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingVideo(true);
    }

    function handleVideoDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingVideo(false);
    }

    function handleVideoDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingVideo(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processVideoFile(e.dataTransfer.files[0]);
        }
    }

    function handleThumbnailDragOver(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingThumbnail(true);
    }

    function handleThumbnailDragLeave(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingThumbnail(false);
    }

    function handleThumbnailDrop(e) {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingThumbnail(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processThumbnailFile(e.dataTransfer.files[0]);
        }
    }

    async function handlePostVlog() {
        if (!selectedVideo) {
            alert("Te rog să selectezi un videoclip din calculator!");
            openVideoExplorer();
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
        formData.append('video', selectedVideo);
        if (selectedThumbnail) {
            formData.append('thumbnail', selectedThumbnail);
        }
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

            if (thumbnailPreviewUrl) {
                URL.revokeObjectURL(thumbnailPreviewUrl);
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

                <input type="file" accept="video/*" ref={videoInputRef}
                    onChange={handleVideoChange} style={{ display: 'none' }} />

                <input type="file" accept="image/*" ref={thumbnailInputRef}
                    onChange={handleThumbnailChange} style={{ display: 'none' }} />

                <div className="post-media-side">
                    <div className={`upload-video-box ${isDraggingVideo ? 'dragging' : ''}`}
                        onClick={openVideoExplorer} onDragOver={handleVideoDragOver}
                        onDragLeave={handleVideoDragLeave} onDrop={handleVideoDrop}>
                        {!selectedVideo && (
                            <button type="button" className="upload-video-btn"
                                onClick={(e) => { e.stopPropagation(); openVideoExplorer(); }}>
                                <img src={agrafa} alt="agrafa" />
                                <span>Upload video</span>
                            </button>
                        )}

                        {selectedVideo && (
                            <p className="selected-file-name">{selectedVideo.name}</p>
                        )}
                    </div>

                    <div className={`upload-thumbnail-box ${isDraggingThumbnail ? 'dragging' : ''}`}
                        onClick={openThumbnailExplorer} onDragOver={handleThumbnailDragOver}
                        onDragLeave={handleThumbnailDragLeave} onDrop={handleThumbnailDrop}>
                        {!selectedThumbnail && (
                            <button type="button" className="upload-video-btn"
                                onClick={(e) => { e.stopPropagation(); openThumbnailExplorer(); }}>
                                <img src={agrafa} alt="agrafa" />
                                <span>Upload placeholder image</span>
                            </button>
                        )}

                        {selectedThumbnail && (
                            <img src={thumbnailPreviewUrl} alt="thumbnail" className="upload-preview-thumbnail" />
                        )}
                    </div>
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