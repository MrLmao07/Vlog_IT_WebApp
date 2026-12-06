import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import './Profile.css';

import logo from "../../assets/logo.svg";
import filter from "../../assets/filters.png";
import play from "../../assets/playicon.svg";
import x from "../../assets/X.svg";
import like from "../../assets/like.png";
import liked from "../../assets/liked.png";
import lupa from "../../assets/lupa.svg";

export default function Profile() {
    let initialUser = {};
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        initialUser = JSON.parse(savedUser);
    }

    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(initialUser);
    const [vlogs, setVlogs] = useState([]);
    const [allPlatformVlogs, setAllPlatformVlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [navSearchOpen, setNavSearchOpen] = useState(false);
    const [navSearchQuery, setNavSearchQuery] = useState('');
    const [navSuggestionsOpen, setNavSuggestionsOpen] = useState(false);
    const navSearchRef = useRef(null);

    const [filterOpen, setFilterOpen] = useState(false);
    const [filterSearchText, setFilterSearchText] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);
    const filterCardRef = useRef(null);

    const [editingProfile, setEditingProfile] = useState(false);
    const [editUsername, setEditUsername] = useState('');
    const [editProfilePicFile, setEditProfilePicFile] = useState(null);
    const [editProfilePicPreview, setEditProfilePicPreview] = useState('');
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const profilePicInputRef = useRef(null);

    const [viewingVlog, setViewingVlog] = useState(null);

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

                const allRes = await fetch(server + '/vlogs');
                const allData = await allRes.json();
                if (allRes.ok && allData.vlogs) {
                    setAllPlatformVlogs(allData.vlogs);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchProfileData();
    }, [navigate]);

    useEffect(() => {
        if (!navSearchOpen) {
            return;
        }

        function handleClickOutsideNavSearch(e) {
            if (navSearchRef.current && !navSearchRef.current.contains(e.target)) {
                setNavSuggestionsOpen(false);
                setNavSearchOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutsideNavSearch);
        return () => {
            document.removeEventListener('mousedown', handleClickOutsideNavSearch);
        };
    }, [navSearchOpen]);

    useEffect(() => {
        if (!filterOpen) {
            return;
        }

        function handleClickOutsideFilter(e) {
            if (filterCardRef.current && !filterCardRef.current.contains(e.target)) {
                setFilterSearchText('');
                setFilterOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutsideFilter);
        return () => {
            document.removeEventListener('mousedown', handleClickOutsideFilter);
        };
    }, [filterOpen]);

    useEffect(() => {
        if (!viewingVlog) {
            return;
        }

        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                setViewingVlog(null);
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [viewingVlog]);

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        setMenuOpen(false);
        navigate('/');
        window.location.reload();
    }

    function handleSearchClick() {
        const token = localStorage.getItem('token');
        if (!token) {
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

    function getNavSuggestions() {
        const query = navSearchQuery.trim().toLowerCase();
        if (!query) {
            return [];
        }

        const sourceList = allPlatformVlogs.length > 0 ? allPlatformVlogs : vlogs;
        const suggestions = [];
        for (let i = 0; i < sourceList.length; i++) {
            const title = sourceList[i].title || '';
            if (title.toLowerCase().includes(query)) {
                suggestions.push(sourceList[i]);
            }
        }
        return suggestions;
    }

    function formatTimeAgo(dateString) {
        if (!dateString) {
            return 'Just now';
        }

        const created = new Date(dateString).getTime();
        if (Number.isNaN(created)) {
            return 'Just now';
        }

        const diffSeconds = Math.max(0, Math.floor((Date.now() - created) / 1000));
        if (diffSeconds < 60) {
            return 'Just now';
        }

        const diffMinutes = Math.floor(diffSeconds / 60);
        if (diffMinutes < 60) {
            return diffMinutes + 'm ago';
        }

        const diffHours = Math.floor(diffMinutes / 60);
        if (diffHours < 24) {
            return diffHours + 'h ago';
        }

        const diffDays = Math.floor(diffHours / 24);
        if (diffDays < 30) {
            return diffDays + 'd ago';
        }

        const diffMonths = Math.floor(diffDays / 30);
        if (diffMonths < 12) {
            return diffMonths + 'mo ago';
        }

        const diffYears = Math.floor(diffMonths / 12);
        return diffYears + 'y ago';
    }

    function openEditProfileModal() {
        setEditUsername(user.name || '');
        setEditProfilePicFile(null);
        setEditProfilePicPreview('');
        setEditingProfile(true);
    }

    function closeEditProfileModal() {
        if (editProfilePicPreview) {
            URL.revokeObjectURL(editProfilePicPreview);
        }
        setEditProfilePicFile(null);
        setEditProfilePicPreview('');
        setEditingProfile(false);
    }

    function openProfilePicExplorer() {
        if (profilePicInputRef.current) {
            profilePicInputRef.current.click();
        }
    }

    function handleProfilePicChange(e) {
        const file = e.target.files[0];
        if (!file) {
            return;
        }

        if (!file.type || !file.type.startsWith('image/')) {
            alert("Te rog să selectezi o imagine validă (ex: .jpg, .png, .webp)!");
            return;
        }

        if (editProfilePicPreview) {
            URL.revokeObjectURL(editProfilePicPreview);
        }

        setEditProfilePicFile(file);
        setEditProfilePicPreview(URL.createObjectURL(file));
    }

    async function handleSaveProfile() {
        if (!editUsername.trim()) {
            alert("Te rog să completezi username-ul!");
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        const formData = new FormData();
        formData.append('name', editUsername.trim());
        if (editProfilePicFile) {
            formData.append('profilePic', editProfilePicFile);
        }

        setIsSavingProfile(true);

        try {
            const response = await fetch(server + '/user-profile', {
                method: 'PUT',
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
                alert(data.error || "Nu s-a putut actualiza profilul!");
                return;
            }

            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));

            const updatedVlogs = [];
            for (let i = 0; i < vlogs.length; i++) {
                updatedVlogs.push({
                    ...vlogs[i],
                    authorName: data.user.name
                });
            }
            setVlogs(updatedVlogs);

            closeEditProfileModal();
            alert(data.message || "Profil actualizat cu succes!");
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        } finally {
            setIsSavingProfile(false);
        }
    }

    async function handleDeleteProfile() {
        const confirmed = window.confirm("Sigur vrei să îți ștergi definitiv profilul și toate videoclipurile? Această acțiune nu poate fi anulată!");
        if (!confirmed) {
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        try {
            const response = await fetch(server + '/user-profile', {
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
                alert(data.error || "Nu s-a putut șterge profilul!");
                return;
            }

            localStorage.removeItem('token');
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('user');
            alert(data.message || "Profil șters definitiv!");
            navigate('/');
            window.location.reload();
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    async function handleOpenVlog(vlog) {
        const incrementedVlog = {
            ...vlog,
            views: (vlog.views || 0) + 1
        };

        setViewingVlog(incrementedVlog);

        const optimisticList = [];
        for (let i = 0; i < vlogs.length; i++) {
            if (vlogs[i]._id === vlog._id) {
                optimisticList.push(incrementedVlog);
            } else {
                optimisticList.push(vlogs[i]);
            }
        }
        setVlogs(optimisticList);

        try {
            const response = await fetch(server + '/vlogs/' + vlog._id + '/view', {
                method: 'POST',
                keepalive: true
            });
            const data = await response.json();

            if (response.ok && data.vlog) {
                setViewingVlog(data.vlog);

                const syncedList = [];
                for (let i = 0; i < optimisticList.length; i++) {
                    if (optimisticList[i]._id === vlog._id) {
                        syncedList.push(data.vlog);
                    } else {
                        syncedList.push(optimisticList[i]);
                    }
                }
                setVlogs(syncedList);
            }
        } catch (error) {
            console.error(error);
        }
    }

    function isVlogLiked(vlog) {
        const currentUserId = user.id || user._id;
        if (!vlog || !vlog.likedBy || !currentUserId) {
            return false;
        }

        for (let i = 0; i < vlog.likedBy.length; i++) {
            if (vlog.likedBy[i].toString() === currentUserId.toString()) {
                return true;
            }
        }
        return false;
    }

    async function handleToggleLike(vlog) {
        const token = localStorage.getItem('token');
        const currentUserId = user.id || user._id;
        if (!token || !currentUserId) {
            clearSessionAndRedirect();
            return;
        }

        const alreadyLiked = isVlogLiked(vlog);
        const delta = alreadyLiked ? -1 : 1;

        function buildOptimisticVlog(item) {
            if (item._id !== vlog._id) {
                return item;
            }

            const updatedLikedBy = [];
            const oldLikedBy = item.likedBy || [];
            for (let j = 0; j < oldLikedBy.length; j++) {
                if (oldLikedBy[j].toString() !== currentUserId.toString()) {
                    updatedLikedBy.push(oldLikedBy[j]);
                }
            }
            if (!alreadyLiked) {
                updatedLikedBy.push(currentUserId);
            }

            return {
                ...item,
                likes: Math.max(0, (item.likes || 0) + delta),
                likedBy: updatedLikedBy
            };
        }

        const optimisticList = [];
        for (let i = 0; i < vlogs.length; i++) {
            optimisticList.push(buildOptimisticVlog(vlogs[i]));
        }
        setVlogs(optimisticList);

        if (viewingVlog && viewingVlog._id === vlog._id) {
            setViewingVlog(buildOptimisticVlog(viewingVlog));
        }

        try {
            const response = await fetch(server + '/vlogs/' + vlog._id + '/like', {
                method: 'POST',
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

            if (data.vlog) {
                const syncedList = [];
                for (let i = 0; i < optimisticList.length; i++) {
                    if (optimisticList[i]._id === vlog._id) {
                        syncedList.push(data.vlog);
                    } else {
                        syncedList.push(optimisticList[i]);
                    }
                }
                setVlogs(syncedList);

                if (viewingVlog && viewingVlog._id === vlog._id) {
                    setViewingVlog(data.vlog);
                }
            }
        } catch (error) {
            console.error(error);
        }
    }

    function getMatchingTags() {
        const query = filterSearchText.trim().toLowerCase();
        if (!query) {
            return [];
        }

        const uniqueTags = [];
        for (let i = 0; i < vlogs.length; i++) {
            const vlogTags = vlogs[i].tags || [];
            for (let j = 0; j < vlogTags.length; j++) {
                const tag = vlogTags[j].trim();
                if (!tag) {
                    continue;
                }

                let alreadySelected = false;
                for (let k = 0; k < selectedTags.length; k++) {
                    if (selectedTags[k].toLowerCase() === tag.toLowerCase()) {
                        alreadySelected = true;
                        break;
                    }
                }
                if (alreadySelected) {
                    continue;
                }

                let alreadyAdded = false;
                for (let m = 0; m < uniqueTags.length; m++) {
                    if (uniqueTags[m].toLowerCase() === tag.toLowerCase()) {
                        alreadyAdded = true;
                        break;
                    }
                }
                if (!alreadyAdded) {
                    uniqueTags.push(tag);
                }
            }
        }

        const matches = [];
        for (let i = 0; i < uniqueTags.length; i++) {
            if (uniqueTags[i].toLowerCase().includes(query)) {
                matches.push(uniqueTags[i]);
            }
        }
        return matches;
    }

    function handleAddFilterTag(tag) {
        const updated = [];
        for (let i = 0; i < selectedTags.length; i++) {
            updated.push(selectedTags[i]);
        }
        updated.push(tag);
        setSelectedTags(updated);
        setFilterSearchText('');
    }

    function handleRemoveFilterTag(tagToRemove) {
        const remaining = [];
        for (let i = 0; i < selectedTags.length; i++) {
            if (selectedTags[i] !== tagToRemove) {
                remaining.push(selectedTags[i]);
            }
        }
        setSelectedTags(remaining);
    }

    function getFilteredVlogs() {
        if (selectedTags.length === 0) {
            return vlogs;
        }

        const filtered = [];
        for (let i = 0; i < vlogs.length; i++) {
            const vlogTags = vlogs[i].tags || [];
            let matchesAny = false;

            for (let j = 0; j < selectedTags.length; j++) {
                const target = selectedTags[j].toLowerCase();

                for (let k = 0; k < vlogTags.length; k++) {
                    if (vlogTags[k].toLowerCase() === target) {
                        matchesAny = true;
                        break;
                    }
                }

                if (matchesAny) {
                    break;
                }
            }

            if (matchesAny) {
                filtered.push(vlogs[i]);
            }
        }

        return filtered;
    }

    function startEditVlog(vlog) {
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
            if (viewingVlog && viewingVlog._id === editingVlog._id) {
                setViewingVlog(data.vlog);
            }
            setEditingVlog(null);
            alert(data.message || "Vlog actualizat cu succes!");
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    async function handleDeleteVlog(vlogId) {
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
            if (viewingVlog && viewingVlog._id === vlogId) {
                setViewingVlog(null);
            }
            setEditingVlog(null);
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    let firstLetter = 'U';
    let userName = 'Utilizator';
    let userEmail = '-';
    let userTelephone = '-';

    if (user && user.name) {
        firstLetter = user.name.charAt(0).toUpperCase();
        userName = user.name;
    }
    if (user && user.email) {
        userEmail = user.email;
    }
    if (user && user.telephone) {
        userTelephone = user.telephone;
    }

    const navSuggestions = getNavSuggestions();
    const matchingTags = getMatchingTags();
    const displayedVlogs = getFilteredVlogs();
    const currentAvatarSrc = editProfilePicPreview || user.profilePic;

    return (
        <div className="profile-page-container">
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
                    {navSearchOpen ? (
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

                            {navSuggestionsOpen && navSuggestions.length > 0 && (
                                <div className="nav-search-suggestions">
                                    {navSuggestions.map((item) => (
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

                    <p
                        className="nav-active-item"
                        onClick={() => { setMenuOpen(false); navigate('/profile'); }}
                    >
                        Profil
                    </p>
                    <p onClick={handleLogout}>Logout</p>
                </div>
            </div>

            <div className="Profile-container">
                <div className="profile-header">
                    <div className="profile-user-section">
                        <div className="profile-avatar">
                            {user.profilePic ? (
                                <img src={user.profilePic} alt={userName} className="profile-avatar-img" />
                            ) : (
                                <span>{firstLetter}</span>
                            )}
                        </div>

                        <div className="profile-details">
                            <div className="profile-name">
                                <h2>{userName}</h2>
                                {user.admin && <span className="admin-badge">ADMIN</span>}
                            </div>

                            <div className="profile-sub-row">
                                <div className="profile-contact-info">
                                    <p>Email: {userEmail}</p>
                                    <p>Telefon: {userTelephone}</p>
                                </div>
                                <button className="profile-action-btn" onClick={openEditProfileModal}>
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

                        <div className="filters-wrapper">
                            <button className="profile-action-btn filter-btn" onClick={() => setFilterOpen(true)}>
                                <img src={filter} alt="filter" />
                                <span>Filters</span>
                            </button>

                            {filterOpen && (
                                <div className="tag-filter-card" ref={filterCardRef} onClick={(e) => e.stopPropagation()}>
                                    <h4 className="tag-filter-title">FILTER BY TAGS</h4>

                                    {selectedTags.length > 0 && (
                                        <div className="selected-tags-stack">
                                            {selectedTags.map((tag) => {
                                                return (
                                                    <div className="selected-tag-pill" key={tag} onClick={() => handleRemoveFilterTag(tag)}>
                                                        <span>{tag}</span>
                                                        <span className="remove-tag-x">✕</span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}

                                    <input type="text" className="tag-filter-input" value={filterSearchText}
                                        onChange={(e) => setFilterSearchText(e.target.value)} placeholder="Search..." autoFocus />

                                    {matchingTags.length > 0 && (
                                        <div className="matching-tags-list">
                                            {matchingTags.map((tag) => {
                                                return (
                                                    <div className="matching-tag-item" key={tag} onClick={() => handleAddFilterTag(tag)}>
                                                        {tag}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {loading && (
                        <p className="profile-status-msg">Se încarcă vlogurile...</p>
                    )}

                    {!loading && (
                        <div className="profile-vlogs-grid">
                            {displayedVlogs.map((vlog) => {
                                const vlogLiked = isVlogLiked(vlog);
                                return (
                                    <div className="vlog-card" key={vlog._id}>
                                        <div className="vlog-thumbnail" onClick={() => handleOpenVlog(vlog)}>
                                            {vlog.thumbnail ? (
                                                <img src={vlog.thumbnail} alt={vlog.title} className="vlog-thumb-media" />
                                            ) : (
                                                <video src={vlog.videoUrl} preload="metadata" muted className="vlog-thumb-media" />
                                            )}
                                            <img src={play} alt="play" className="play-overlay-icon" />
                                        </div>

                                        <div className="vlog-card-info">
                                            <div className="vlog-title-row">
                                                <p className="vlog-card-title" onClick={() => handleOpenVlog(vlog)}>
                                                    {vlog.title}
                                                </p>

                                                <div className="vlog-title-actions">
                                                    <div className="vlog-like-box" onClick={() => handleToggleLike(vlog)}>
                                                        <img src={vlogLiked ? liked : like} alt="like" className="vlog-like-icon" />
                                                        <span className="vlog-like-count">{vlog.likes || 0}</span>
                                                    </div>

                                                    <span className="vlog-dots-btn" onClick={() => startEditVlog(vlog)}>
                                                        ⋮
                                                    </span>
                                                </div>
                                            </div>

                                            <p className="vlog-card-meta">
                                                {vlog.views || 0} views
                                            </p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            </div>

            {viewingVlog && (
                <div className="view-vlog-overlay" onClick={() => setViewingVlog(null)}>
                    <div className="view-vlog-modal" onClick={(e) => e.stopPropagation()}>
                        <img src={x} alt="close" className="close-view-vlog-btn" onClick={() => setViewingVlog(null)} />

                        <div className="view-vlog-video-box">
                            <video
                                src={viewingVlog.videoUrl}
                                poster={viewingVlog.thumbnail || undefined}
                                controls
                                autoPlay
                                className="view-vlog-player"
                            />
                        </div>

                        <div className="view-vlog-header-row">
                            <h2 className="view-vlog-title">{viewingVlog.title}</h2>

                            <div className="vlog-like-box view-vlog-like-box" onClick={() => handleToggleLike(viewingVlog)}>
                                <img src={isVlogLiked(viewingVlog) ? liked : like} alt="like" className="vlog-like-icon" />
                                <span className="vlog-like-count">{viewingVlog.likes || 0}</span>
                            </div>
                        </div>

                        <div className="view-vlog-meta-tags-row">
                            <span>{viewingVlog.views || 0} views</span>
                            <span>{formatTimeAgo(viewingVlog.createdAt)}</span>

                            <div className="view-vlog-inline-tags">
                                <span className="view-vlog-tags-label">Tags:</span>
                                <div className="view-vlog-tags-list">
                                    {viewingVlog.tags && viewingVlog.tags.length > 0 ? (
                                        viewingVlog.tags.map((tag) => {
                                            return (
                                                <span className="view-vlog-tag-pill" key={tag}>
                                                    {tag}
                                                </span>
                                            );
                                        })
                                    ) : (
                                        <span className="view-vlog-tag-pill">NONE</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {viewingVlog.description && viewingVlog.description.trim() && (
                            <p className="view-vlog-description-text">
                                {viewingVlog.description}
                            </p>
                        )}
                    </div>
                </div>
            )}

            {editingProfile && (
                <div className="edit-overlay" onClick={closeEditProfileModal}>
                    <div className="edit-card" onClick={(e) => e.stopPropagation()}>
                        <img src={x} alt="close" className="close-edit-btn" onClick={closeEditProfileModal} />

                        <input type="file" accept="image/*" ref={profilePicInputRef}
                            onChange={handleProfilePicChange} style={{ display: 'none' }} />

                        <div className="edit-top-row">
                            <div className="edit-profile-left">
                                <div className="edit-profile-avatar-box" onClick={openProfilePicExplorer}>
                                    {currentAvatarSrc ? (
                                        <img src={currentAvatarSrc} alt={userName} className="profile-avatar-img" />
                                    ) : (
                                        <span>{firstLetter}</span>
                                    )}
                                </div>
                            </div>

                            <div className="edit-fields-side">
                                <div className="edit-underline-field">
                                    <span>Username:</span>
                                    <input type="text" value={editUsername} onChange={(e) => setEditUsername(e.target.value)} />
                                </div>
                            </div>
                        </div>

                        <div className="edit-actions">
                            <button className="edit-profile-save-btn" onClick={handleSaveProfile} disabled={isSavingProfile}>
                                {isSavingProfile ? 'Saving...' : 'Save changes'}
                            </button>
                            <button className="edit-profile-delete-btn" onClick={handleDeleteProfile}>
                                Delete Profile
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {editingVlog && (
                <div className="edit-overlay" onClick={() => setEditingVlog(null)}>
                    <div className="edit-card" onClick={(e) => e.stopPropagation()}>
                        <img src={x} alt="close" className="close-edit-btn" onClick={() => setEditingVlog(null)} />

                        <div className="edit-top-row">
                            <div className="edit-thumbnail-box">
                                {editingVlog.thumbnail ? (
                                    <img src={editingVlog.thumbnail} alt={editingVlog.title} className="vlog-thumb-media" />
                                ) : (
                                    <video src={editingVlog.videoUrl} preload="metadata" muted className="vlog-thumb-media" />
                                )}
                                <img src={play} alt="play" className="play-overlay-icon" />
                            </div>

                            <div className="edit-fields-side">
                                <div className="edit-underline-field">
                                    <span>Video name:</span>
                                    <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} />
                                </div>

                                <div className="edit-underline-field">
                                    <span>Description:</span>
                                    <input type="text" value={editDescription} onChange={(e) => setEditDescription(e.target.value)} />
                                </div>

                                <div className="edit-underline-field">
                                    <span>Tags:</span>
                                    <input type="text" value={editTags} onChange={(e) => setEditTags(e.target.value)} placeholder="NONE" />
                                </div>
                            </div>
                        </div>

                        <div className="edit-actions">
                            <button className="edit-action-btn" onClick={handleSaveEdit}>
                                Save changes
                            </button>
                            <button className="edit-action-btn" onClick={() => handleDeleteVlog(editingVlog._id)}>
                                Delete video
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}