import { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import './VlogsPage.css';

import logo from "../../assets/logo.svg";
import filter from "../../assets/filters.png";
import play from "../../assets/playicon.svg";
import x from "../../assets/X.svg";
import like from "../../assets/like.png";
import liked from "../../assets/liked.png";
import lupa from "../../assets/lupa.svg";
import sageata_stanga from "../../assets/sageata_stanga.png";
import sageata_dreapta from "../../assets/sageata_dreapta.png";

export default function VlogsPage() {
    let initialUser = null;
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
        initialUser = JSON.parse(savedUser);
    }

    const [searchParams, setSearchParams] = useSearchParams();
    const initialSearch = searchParams.get('search') || '';

    const [menuOpen, setMenuOpen] = useState(false);
    const [user, setUser] = useState(initialUser);
    const [vlogs, setVlogs] = useState([]);
    const [mostLikedVlogs, setMostLikedVlogs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [navSearchOpen, setNavSearchOpen] = useState(false);
    const [navSearchQuery, setNavSearchQuery] = useState(initialSearch);
    const [navSuggestionsOpen, setNavSuggestionsOpen] = useState(false);
    const navSearchRef = useRef(null);

    const [searchQuery, setSearchQuery] = useState(initialSearch);
    const [appliedSearchQuery, setAppliedSearchQuery] = useState(initialSearch);
    const [searchSuggestionsOpen, setSearchSuggestionsOpen] = useState(false);
    const searchBoxRef = useRef(null);

    const [filterOpen, setFilterOpen] = useState(false);
    const [filterSearchText, setFilterSearchText] = useState('');
    const [selectedTags, setSelectedTags] = useState([]);
    const filterCardRef = useRef(null);

    const [viewingVlog, setViewingVlog] = useState(null);
    const [comments, setComments] = useState([]);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [isPostingComment, setIsPostingComment] = useState(false);

    const [editingVlog, setEditingVlog] = useState(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [editTags, setEditTags] = useState('');

    const [mobileAllIndex, setMobileAllIndex] = useState(0);
    const [mobileTopIndex, setMobileTopIndex] = useState(0);

    const navigate = useNavigate();
    const server = 'http://localhost:6969';

    function clearSessionAndRedirect() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        navigate('/signin');
    }

    async function fetchTopVlogs() {
        try {
            const response = await fetch(server + '/vlogs/top');
            const data = await response.json();
            if (response.ok && data.vlogs) {
                setMostLikedVlogs(data.vlogs);
            }
        } catch (error) {
            console.error(error);
        }
    }

    useEffect(() => {
        const paramSearch = searchParams.get('search') || '';
        setSearchQuery(paramSearch);
        setAppliedSearchQuery(paramSearch);
    }, [searchParams]);

    useEffect(() => {
        async function fetchVlogsData() {
            const token = localStorage.getItem('token');
            if (!token) {
                clearSessionAndRedirect();
                return;
            }

            try {
                const profileRes = await fetch(server + '/user-profile', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    }
                });

                const profileData = await profileRes.json();

                if (!profileRes.ok) {
                    clearSessionAndRedirect();
                    return;
                }

                setUser(profileData.user);
                localStorage.setItem('user', JSON.stringify(profileData.user));

                const allRes = await fetch(server + '/vlogs');
                const allData = await allRes.json();
                if (allRes.ok && allData.vlogs) {
                    setVlogs(allData.vlogs);
                }

                await fetchTopVlogs();
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        }

        fetchVlogsData();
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
        if (!searchSuggestionsOpen) {
            return;
        }

        function handleClickOutsideSearch(e) {
            if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
                setSearchSuggestionsOpen(false);
            }
        }

        document.addEventListener('mousedown', handleClickOutsideSearch);
        return () => {
            document.removeEventListener('mousedown', handleClickOutsideSearch);
        };
    }, [searchSuggestionsOpen]);

    useEffect(() => {
        if (!viewingVlog) {
            return;
        }

        function handleKeyDown(e) {
            if (e.key === 'Escape') {
                closeViewVlogModal();
            }
        }

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [viewingVlog]);

    useEffect(() => {
        setMobileAllIndex(0);
    }, [appliedSearchQuery, selectedTags]);

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('user');
        setMenuOpen(false);
        navigate('/');
        window.location.reload();
    }

    function handleNavSearchClick() {
        const token = localStorage.getItem('token');
        if (!token) {
            setMenuOpen(false);
            navigate('/signin');
            return;
        }

        setNavSearchQuery(searchQuery);
        setNavSearchOpen(true);
        setNavSuggestionsOpen(true);
    }

    function handleExecuteNavSearch() {
        const trimmed = navSearchQuery.trim();
        setSearchQuery(trimmed);
        setAppliedSearchQuery(trimmed);
        if (trimmed) {
            setSearchParams({ search: trimmed });
        } else {
            setSearchParams({});
        }
        setNavSuggestionsOpen(false);
        setNavSearchOpen(false);
        setMenuOpen(false);
    }

    function handleExecuteSearch() {
        const trimmed = searchQuery.trim();
        setAppliedSearchQuery(trimmed);
        if (trimmed) {
            setSearchParams({ search: trimmed });
        } else {
            setSearchParams({});
        }
        setSearchSuggestionsOpen(false);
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

    function closeViewVlogModal() {
        setViewingVlog(null);
        setComments([]);
        setCommentText('');
    }

    async function fetchVlogComments(vlogId) {
        setCommentsLoading(true);
        try {
            const response = await fetch(server + '/vlogs/' + vlogId + '/comments');
            const data = await response.json();
            if (response.ok && data.comments) {
                setComments(data.comments);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setCommentsLoading(false);
        }
    }

    async function handleOpenVlog(vlog) {
        const incrementedVlog = {
            ...vlog,
            views: (vlog.views || 0) + 1
        };

        setViewingVlog(incrementedVlog);
        setComments([]);
        setCommentText('');
        fetchVlogComments(vlog._id);

        const optimisticAll = [];
        for (let i = 0; i < vlogs.length; i++) {
            if (vlogs[i]._id === vlog._id) {
                optimisticAll.push(incrementedVlog);
            } else {
                optimisticAll.push(vlogs[i]);
            }
        }
        setVlogs(optimisticAll);

        const optimisticTop = [];
        for (let i = 0; i < mostLikedVlogs.length; i++) {
            if (mostLikedVlogs[i]._id === vlog._id) {
                optimisticTop.push(incrementedVlog);
            } else {
                optimisticTop.push(mostLikedVlogs[i]);
            }
        }
        setMostLikedVlogs(optimisticTop);

        try {
            const response = await fetch(server + '/vlogs/' + vlog._id + '/view', {
                method: 'POST',
                keepalive: true
            });
            const data = await response.json();

            if (response.ok && data.vlog) {
                setViewingVlog(data.vlog);

                const syncedAll = [];
                for (let i = 0; i < optimisticAll.length; i++) {
                    if (optimisticAll[i]._id === vlog._id) {
                        syncedAll.push(data.vlog);
                    } else {
                        syncedAll.push(optimisticAll[i]);
                    }
                }
                setVlogs(syncedAll);

                const syncedTop = [];
                for (let i = 0; i < optimisticTop.length; i++) {
                    if (optimisticTop[i]._id === vlog._id) {
                        syncedTop.push(data.vlog);
                    } else {
                        syncedTop.push(optimisticTop[i]);
                    }
                }
                setMostLikedVlogs(syncedTop);
            }
        } catch (error) {
            console.error(error);
        }
    }

    async function handleAddComment(e) {
        if (e) {
            e.preventDefault();
        }

        if (!viewingVlog || !commentText.trim() || isPostingComment) {
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        setIsPostingComment(true);

        try {
            const response = await fetch(server + '/vlogs/' + viewingVlog._id + '/comments', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify({
                    text: commentText.trim()
                })
            });

            const data = await response.json();

            if (!response.ok) {
                if (response.status === 401) {
                    clearSessionAndRedirect();
                    return;
                }
                alert(data.error || "Nu s-a putut adăuga comentariul.");
                return;
            }

            if (data.comment) {
                setComments([data.comment, ...comments]);
                setCommentText('');
            }
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        } finally {
            setIsPostingComment(false);
        }
    }

    function canDeleteComment(comment) {
        if (!user || !comment) {
            return false;
        }

        const currentUserId = (user.id || user._id || '').toString();
        if (!currentUserId) {
            return false;
        }

        if (user.admin === true) {
            return true;
        }

        if (comment.authorId && comment.authorId.toString() === currentUserId) {
            return true;
        }

        if (viewingVlog && viewingVlog.authorId && viewingVlog.authorId.toString() === currentUserId) {
            return true;
        }

        return false;
    }

    async function handleDeleteComment(commentId) {
        if (!viewingVlog) {
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            clearSessionAndRedirect();
            return;
        }

        try {
            const response = await fetch(server + '/vlogs/' + viewingVlog._id + '/comments/' + commentId, {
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
                alert(data.error || "Nu s-a putut șterge comentariul.");
                return;
            }

            const remaining = [];
            for (let i = 0; i < comments.length; i++) {
                if (comments[i]._id !== commentId) {
                    remaining.push(comments[i]);
                }
            }
            setComments(remaining);
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    function canEditVlog() {
        if (!user || user.admin !== true) {
            return false;
        }

        return true;
    }

    function isVlogLiked(vlog) {
        if (!user || !vlog || !vlog.likedBy) {
            return false;
        }

        const currentUserId = user.id || user._id;
        if (!currentUserId) {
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
        const currentToken = localStorage.getItem('token');
        const currentUserId = user ? (user.id || user._id) : null;

        if (!currentToken || !currentUserId) {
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

        const optimisticAll = [];
        for (let i = 0; i < vlogs.length; i++) {
            optimisticAll.push(buildOptimisticVlog(vlogs[i]));
        }
        setVlogs(optimisticAll);

        const optimisticTop = [];
        for (let i = 0; i < mostLikedVlogs.length; i++) {
            optimisticTop.push(buildOptimisticVlog(mostLikedVlogs[i]));
        }
        setMostLikedVlogs(optimisticTop);

        if (viewingVlog && viewingVlog._id === vlog._id) {
            setViewingVlog(buildOptimisticVlog(viewingVlog));
        }

        try {
            const response = await fetch(server + '/vlogs/' + vlog._id + '/like', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + currentToken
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
                const syncedAll = [];
                for (let i = 0; i < optimisticAll.length; i++) {
                    if (optimisticAll[i]._id === vlog._id) {
                        syncedAll.push(data.vlog);
                    } else {
                        syncedAll.push(optimisticAll[i]);
                    }
                }
                setVlogs(syncedAll);

                if (viewingVlog && viewingVlog._id === vlog._id) {
                    setViewingVlog(data.vlog);
                }

                await fetchTopVlogs();
            }
        } catch (error) {
            console.error(error);
        }
    }

    function startEditVlog(vlog) {
        if (!canEditVlog()) {
            return;
        }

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
            await fetchTopVlogs();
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
                closeViewVlogModal();
            }
            await fetchTopVlogs();
            setEditingVlog(null);
        } catch (error) {
            console.error(error);
            alert("Nu s-a putut contacta serverul.");
        }
    }

    function getNavTitleSuggestions() {
        const query = navSearchQuery.trim().toLowerCase();
        if (!query) {
            return [];
        }

        const suggestions = [];
        for (let i = 0; i < vlogs.length; i++) {
            const title = vlogs[i].title || '';
            if (title.toLowerCase().includes(query)) {
                suggestions.push(vlogs[i]);
            }
        }
        return suggestions;
    }

    function getTitleSuggestions() {
        const query = searchQuery.trim().toLowerCase();
        if (!query) {
            return [];
        }

        const suggestions = [];
        for (let i = 0; i < vlogs.length; i++) {
            const title = vlogs[i].title || '';
            if (title.toLowerCase().includes(query)) {
                suggestions.push(vlogs[i]);
            }
        }
        return suggestions;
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
        const query = appliedSearchQuery.trim().toLowerCase();
        const filtered = [];

        for (let i = 0; i < vlogs.length; i++) {
            const vlog = vlogs[i];

            if (query) {
                const titleMatch = (vlog.title || '').toLowerCase().includes(query);
                if (!titleMatch) {
                    continue;
                }
            }

            if (selectedTags.length > 0) {
                const vlogTags = vlog.tags || [];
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

                if (!matchesAny) {
                    continue;
                }
            }

            filtered.push(vlog);
        }

        return filtered;
    }

    function handlePrevAll() {
        if (displayedVlogs.length === 0) {
            return;
        }
        if (mobileAllIndex === 0) {
            setMobileAllIndex(displayedVlogs.length - 1);
        } else {
            setMobileAllIndex(mobileAllIndex - 1);
        }
    }

    function handleNextAll() {
        if (displayedVlogs.length === 0) {
            return;
        }
        if (mobileAllIndex >= displayedVlogs.length - 1) {
            setMobileAllIndex(0);
        } else {
            setMobileAllIndex(mobileAllIndex + 1);
        }
    }

    function handlePrevTop() {
        if (mostLikedVlogs.length === 0) {
            return;
        }
        if (mobileTopIndex === 0) {
            setMobileTopIndex(mostLikedVlogs.length - 1);
        } else {
            setMobileTopIndex(mobileTopIndex - 1);
        }
    }

    function handleNextTop() {
        if (mostLikedVlogs.length === 0) {
            return;
        }
        if (mobileTopIndex >= mostLikedVlogs.length - 1) {
            setMobileTopIndex(0);
        } else {
            setMobileTopIndex(mobileTopIndex + 1);
        }
    }

    function renderVlogCard(vlog, isMobileSlide) {
        const vlogLiked = isVlogLiked(vlog);
        const editable = canEditVlog();
        const vlogTags = vlog.tags || [];
        const cardClass = isMobileSlide ? "vlogs-item-card mobile-slide-card" : "vlogs-item-card";

        return (
            <div className={cardClass} key={vlog._id}>
                <div className="vlogs-thumbnail" onClick={() => handleOpenVlog(vlog)}>
                    {vlog.thumbnail ? (
                        <img src={vlog.thumbnail} alt={vlog.title} className="vlogs-thumb-media" />
                    ) : (
                        <video src={vlog.videoUrl} preload="metadata" muted className="vlogs-thumb-media" />
                    )}
                    <img src={play} alt="play" className="vlogs-play-icon" />
                </div>

                <div className="vlogs-item-info">
                    <div className="vlogs-title-row">
                        <p className="vlogs-item-title" onClick={() => handleOpenVlog(vlog)}>
                            {vlog.title}
                        </p>

                        <div className="vlogs-title-actions">
                            <div className="vlogs-like-box" onClick={() => handleToggleLike(vlog)}>
                                <img src={vlogLiked ? liked : like} alt="like" className="vlogs-like-icon" />
                                <span className="vlogs-like-count">{vlog.likes || 0}</span>
                            </div>

                            {editable && (
                                <span className="vlogs-dots-btn" onClick={() => startEditVlog(vlog)}>
                                    ⋮
                                </span>
                            )}
                        </div>
                    </div>

                    <p className="vlogs-item-views">{vlog.views || 0} views</p>

                    <div className="vlogs-tags-row">
                        <span className="vlogs-tags-label">Tags:</span>

                        <div className="vlogs-tags-list">
                            {vlogTags.length > 0 ? (
                                vlogTags.map((tag) => {
                                    return (
                                        <span className="vlogs-tag-pill" key={tag}>
                                            {tag}
                                        </span>
                                    );
                                })
                            ) : (
                                <span className="vlogs-tag-pill">NONE</span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const navTitleSuggestions = getNavTitleSuggestions();
    const titleSuggestions = getTitleSuggestions();
    const matchingTags = getMatchingTags();
    const displayedVlogs = getFilteredVlogs();

    const safeAllIndex = displayedVlogs.length > 0 ? (mobileAllIndex % displayedVlogs.length) : 0;
    const safeTopIndex = mostLikedVlogs.length > 0 ? (mobileTopIndex % mostLikedVlogs.length) : 0;

    return (
        <div className="vlogs-page-container">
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

                <div className={`vlogs-options ${menuOpen ? 'open' : ''}`}>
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
                                            handleExecuteNavSearch();
                                        } else if (e.key === 'Escape') {
                                            setNavSuggestionsOpen(false);
                                            setNavSearchOpen(false);
                                        }
                                    }}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setNavSearchQuery(val);
                                        setNavSuggestionsOpen(true);
                                        if (!val.trim()) {
                                            setSearchQuery('');
                                            setAppliedSearchQuery('');
                                            setSearchParams({});
                                        }
                                    }}
                                />
                                <img
                                    src={lupa}
                                    alt="search"
                                    className="nav-search-icon"
                                    onClick={handleExecuteNavSearch}
                                />
                            </div>

                            {navSuggestionsOpen && navTitleSuggestions.length > 0 && (
                                <div className="nav-search-suggestions">
                                    {navTitleSuggestions.map((item) => (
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
                        <p className="nav-active-item" onClick={handleNavSearchClick}>Search</p>
                    )}

                    <p onClick={() => { setMenuOpen(false); navigate('/profile'); }}>Profil</p>
                    <p onClick={handleLogout}>Logout</p>
                </div>
            </div>

            <div className="vlogs-search-wrapper" ref={searchBoxRef}>
                <div className="vlogs-search-bar">
                    <input type="text" className="vlogs-search-input" value={searchQuery} placeholder="Search"
                        onFocus={() => setSearchSuggestionsOpen(true)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                handleExecuteSearch();
                            }
                        }}
                        onChange={(e) => {
                            const val = e.target.value;
                            setSearchQuery(val);
                            setSearchSuggestionsOpen(true);
                            if (!val.trim()) {
                                setAppliedSearchQuery('');
                                setSearchParams({});
                            }
                        }} />
                    <img src={lupa} alt="search" className="vlogs-search-icon" onClick={handleExecuteSearch} />
                </div>

                {searchSuggestionsOpen && titleSuggestions.length > 0 && (
                    <div className="vlogs-search-suggestions">
                        {titleSuggestions.map((item) => {
                            return (
                                <div className="vlogs-suggestion-item" key={item._id}
                                    onClick={() => {
                                        setSearchQuery(item.title);
                                        setSearchSuggestionsOpen(false);
                                    }}>
                                    {item.title}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="vlogs-main-layout">
                <div className="all-vlogs-card">
                    <div className="all-vlogs-header">
                        <div className="header-spacer"></div>
                        <h2>VLOGURI IT</h2>

                        <div className="filters-wrapper">
                            <button className="vlogs-filter-btn" onClick={() => setFilterOpen(true)}>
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
                        <p className="vlogs-status-msg">Se încarcă vlogurile...</p>
                    )}

                    {!loading && displayedVlogs.length === 0 && (
                        <p className="vlogs-status-msg">Nu s-a găsit niciun vlog.</p>
                    )}

                    {!loading && displayedVlogs.length > 0 && (
                        <>
                            <div className="all-vlogs-grid">
                                {displayedVlogs.map((vlog) => renderVlogCard(vlog, false))}
                            </div>

                            <div className="mobile-carousel-row">
                                <img src={sageata_stanga} alt="prev" className="carousel-arrow-btn" onClick={handlePrevAll} />

                                <div className="mobile-carousel-content">
                                    {renderVlogCard(displayedVlogs[safeAllIndex], true)}
                                </div>

                                <img src={sageata_dreapta} alt="next" className="carousel-arrow-btn" onClick={handleNextAll} />
                            </div>
                        </>
                    )}
                </div>

                <div className="most-liked-card">
                    <h2>MOST LIKED</h2>

                    {loading && (
                        <p className="vlogs-status-msg">Se încarcă...</p>
                    )}

                    {!loading && mostLikedVlogs.length === 0 && (
                        <p className="vlogs-status-msg">Niciun vlog apreciat încă.</p>
                    )}

                    {!loading && mostLikedVlogs.length > 0 && (
                        <>
                            <div className="most-liked-list">
                                {mostLikedVlogs.map((vlog) => renderVlogCard(vlog, false))}
                            </div>

                            <div className="mobile-carousel-row">
                                <img src={sageata_stanga} alt="prev" className="carousel-arrow-btn" onClick={handlePrevTop} />

                                <div className="mobile-carousel-content">
                                    {renderVlogCard(mostLikedVlogs[safeTopIndex], true)}
                                </div>

                                <img src={sageata_dreapta} alt="next" className="carousel-arrow-btn" onClick={handleNextTop} />
                            </div>
                        </>
                    )}
                </div>
            </div>

            {viewingVlog && (
                <div className="view-vlog-overlay" onClick={closeViewVlogModal}>
                    <div className="view-vlog-modal" onClick={(e) => e.stopPropagation()}>
                        <img src={x} alt="close" className="close-view-vlog-btn" onClick={closeViewVlogModal} />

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

                            <div className="vlogs-like-box view-vlog-like-box" onClick={() => handleToggleLike(viewingVlog)}>
                                <img src={isVlogLiked(viewingVlog) ? liked : like} alt="like" className="vlogs-like-icon" />
                                <span className="vlogs-like-count">{viewingVlog.likes || 0}</span>
                            </div>
                        </div>

                        <div className="view-vlog-meta-tags-row">
                            <span>{viewingVlog.views || 0} views</span>
                            <span>{formatTimeAgo(viewingVlog.createdAt)}</span>

                            <div className="view-vlog-inline-tags">
                                <span className="vlogs-tags-label">Tags:</span>
                                <div className="vlogs-tags-list">
                                    {viewingVlog.tags && viewingVlog.tags.length > 0 ? (
                                        viewingVlog.tags.map((tag) => {
                                            return (
                                                <span className="vlogs-tag-pill" key={tag}>
                                                    {tag}
                                                </span>
                                            );
                                        })
                                    ) : (
                                        <span className="vlogs-tag-pill">NONE</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {viewingVlog.description && viewingVlog.description.trim() && (
                            <p className="view-vlog-description-text">
                                {viewingVlog.description}
                            </p>
                        )}

                        <div className="view-vlog-divider"></div>

                        <div className="view-vlog-comments-section">
                            <p className="view-vlog-comments-count">
                                {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
                            </p>

                            <form className="view-vlog-comment-form" onSubmit={handleAddComment}>
                                <input
                                    type="text"
                                    className="view-vlog-comment-input"
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                    placeholder="Leave a comment..."
                                    maxLength={500}
                                />
                                {commentText.trim() && (
                                    <button
                                        type="submit"
                                        className="view-vlog-comment-submit"
                                        disabled={isPostingComment}
                                    >
                                        {isPostingComment ? '...' : 'Post'}
                                    </button>
                                )}
                            </form>

                            {commentsLoading && (
                                <p className="view-vlog-comments-status">Se încarcă comentariile...</p>
                            )}

                            {!commentsLoading && comments.length > 0 && (
                                <div className="view-vlog-comments-list">
                                    {comments.map((comment) => {
                                        const authorInitial = comment.authorName
                                            ? comment.authorName.charAt(0).toUpperCase()
                                            : 'U';

                                        return (
                                            <div className="view-vlog-comment-item" key={comment._id}>
                                                <div className="view-vlog-comment-avatar">
                                                    {comment.authorProfilePic ? (
                                                        <img
                                                            src={comment.authorProfilePic}
                                                            alt={comment.authorName}
                                                            className="view-vlog-comment-avatar-img"
                                                        />
                                                    ) : (
                                                        <span>{authorInitial}</span>
                                                    )}
                                                </div>

                                                <div className="view-vlog-comment-body">
                                                    <div className="view-vlog-comment-header">
                                                        <span className="view-vlog-comment-author">
                                                            {comment.authorName}
                                                        </span>
                                                        <span className="view-vlog-comment-time">
                                                            {formatTimeAgo(comment.createdAt)}
                                                        </span>
                                                    </div>
                                                    <p className="view-vlog-comment-text">{comment.text}</p>
                                                </div>

                                                {canDeleteComment(comment) && (
                                                    <button
                                                        type="button"
                                                        className="view-vlog-comment-delete"
                                                        onClick={() => handleDeleteComment(comment._id)}
                                                        title="Șterge comentariul"
                                                    >
                                                        ✕
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {editingVlog && user && user.admin === true && (
                <div className="edit-overlay" onClick={() => setEditingVlog(null)}>
                    <div className="edit-card" onClick={(e) => e.stopPropagation()}>
                        <img src={x} alt="close" className="close-edit-btn" onClick={() => setEditingVlog(null)} />

                        <div className="edit-top-row">
                            <div className="edit-thumbnail-box">
                                {editingVlog.thumbnail ? (
                                    <img src={editingVlog.thumbnail} alt={editingVlog.title} className="vlogs-thumb-media" />
                                ) : (
                                    <video src={editingVlog.videoUrl} preload="metadata" muted className="vlogs-thumb-media" />
                                )}
                                <img src={play} alt="play" className="vlogs-play-icon" />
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