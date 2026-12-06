import dns from "node:dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import jwt from "jsonwebtoken";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";

const app = express();
const PORT = 6969;
const JWT_SECRET = process.env.JWT_SECRET || "cheie_secreta_vlog_it_2026_nu_o_publica";

if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

if (!fs.existsSync("thumbnails")) {
    fs.mkdirSync("thumbnails");
}

if (!fs.existsSync("profile_pics")) {
    fs.mkdirSync("profile_pics");
}

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));
app.use("/thumbnails", express.static("thumbnails"));
app.use("/profile_pics", express.static("profile_pics"));

const userSchema = new mongoose.Schema({
    name: String,
    telephone: String,
    email: String,
    password: String,
    profilePic: { type: String, default: "" },
    admin: { type: Boolean, default: false }
});

const userModel = mongoose.model('users', userSchema);

const vlogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, required: true },
    thumbnail: { type: String, default: "" },
    tags: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    likedBy: { type: [mongoose.Schema.Types.ObjectId], ref: 'users', default: [] },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const vlogModel = mongoose.model('vlogs', vlogSchema);

const commentSchema = new mongoose.Schema({
    vlogId: { type: mongoose.Schema.Types.ObjectId, ref: 'vlogs', required: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    authorName: { type: String, required: true },
    authorProfilePic: { type: String, default: "" },
    text: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const commentModel = mongoose.model('comments', commentSchema);

async function cleanupOrphanedData() {
    try {
        const existingUserIds = await userModel.distinct("_id");

        const orphanedVlogs = await vlogModel.find({
            authorId: { $nin: existingUserIds }
        });

        for (let i = 0; i < orphanedVlogs.length; i++) {
            const vlog = orphanedVlogs[i];
            if (vlog.videoUrl && vlog.videoUrl.includes("/uploads/")) {
                const fileName = vlog.videoUrl.split("/uploads/")[1];
                const filePath = path.join("uploads", fileName);
                if (fs.existsSync(filePath)) {
                    fs.unlink(filePath, function () {});
                }
            }
            if (vlog.thumbnail && vlog.thumbnail.includes("/thumbnails/")) {
                const thumbName = vlog.thumbnail.split("/thumbnails/")[1];
                const thumbPath = path.join("thumbnails", thumbName);
                if (fs.existsSync(thumbPath)) {
                    fs.unlink(thumbPath, function () {});
                }
            }
        }

        const deletedVlogsResult = await vlogModel.deleteMany({
            authorId: { $nin: existingUserIds }
        });

        const existingVlogIds = await vlogModel.distinct("_id");

        const deletedCommentsResult = await commentModel.deleteMany({
            $or: [
                { authorId: { $nin: existingUserIds } },
                { vlogId: { $nin: existingVlogIds } }
            ]
        });

        if (deletedVlogsResult.deletedCount > 0 || deletedCommentsResult.deletedCount > 0) {
            console.log(
                `Curățare automată: ${deletedVlogsResult.deletedCount} vloguri orfane și ${deletedCommentsResult.deletedCount} comentarii orfane șterse.`
            );
        }
    } catch (e) {
        console.log("Eroare la curățarea datelor orfane:", e);
    }
}

mongoose.connect("mongodb+srv://octavian2007oti_db_user:g4qOrzKhq6Hj7WX4@workshop.yysu48f.mongodb.net/").then(async () => {
    console.log("Conectare la baza de date reusita!");
    await cleanupOrphanedData();
}).catch((e) => {
    console.log(e);
});

function parseTagsStrtok(rawTags) {
    const result = [];
    if (!rawTags || typeof rawTags !== "string") {
        return result;
    }

    const tokens = rawTags.split(/[\s,]+/);
    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i].trim();
        if (token) {
            let exists = false;
            for (let j = 0; j < result.length; j++) {
                if (result[j].toLowerCase() === token.toLowerCase()) {
                    exists = true;
                    break;
                }
            }
            if (!exists) {
                result.push(token);
            }
        }
    }

    return result;
}

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        if (file.fieldname === "thumbnail") {
            cb(null, "thumbnails/");
        } else if (file.fieldname === "profilePic") {
            cb(null, "profile_pics/");
        } else {
            cb(null, "uploads/");
        }
    },
    filename: function (req, file, cb) {
        const cleanFileName = file.originalname.replace(/\s+/g, "_");
        cb(null, Date.now() + "-" + cleanFileName);
    }
});

function mediaFileFilter(req, file, cb) {
    if (file.fieldname === "video") {
        if (file.mimetype && file.mimetype.startsWith("video/")) {
            cb(null, true);
        } else {
            cb(new Error("Poți încărca doar fișiere video pentru vlog!"), false);
        }
    } else if (file.fieldname === "thumbnail") {
        if (file.mimetype && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Poți încărca doar imagini pentru thumbnail!"), false);
        }
    } else if (file.fieldname === "profilePic") {
        if (file.mimetype && file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Poți încărca doar imagini pentru poza de profil!"), false);
        }
    } else {
        cb(new Error("Câmp de fișier invalid!"), false);
    }
}

const upload = multer({
    storage: storage,
    fileFilter: mediaFileFilter
});

const uploadFields = upload.fields([
    { name: "video", maxCount: 1 },
    { name: "thumbnail", maxCount: 1 }
]);

const uploadProfilePic = upload.single("profilePic");

function generateToken(user) {
    return jwt.sign(
        {
            id: user._id.toString(),
            admin: Boolean(user.admin)
        },
        JWT_SECRET,
        { expiresIn: "7d" }
    );
}

async function requireAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.split(' ')[1]
        : null;

    if (!token) {
        return res.status(401).json({ error: "Token lipsă. Te rog să te autentifici." });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const user = await userModel.findById(decoded.id);

        if (!user) {
            return res.status(401).json({ error: "Utilizator inexistent sau sesiune invalidă." });
        }

        req.currentUser = user;
        req.tokenPayload = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ error: "Token invalid sau expirat. Autentifică-te din nou." });
    }
}

function checkOwnerOrAdmin(resourceAuthorId, currentUser) {
    const isOwner = resourceAuthorId.toString() === currentUser._id.toString();
    const isAdmin = currentUser.admin === true;
    return isOwner || isAdmin;
}

app.post("/user-post", async (req, res) => {
    const { name, telephone, email, password } = req.body;

    if (!name || !name.trim() || !telephone || !telephone.trim() || !email || !email.trim() || !password || !password.trim()) {
        return res.status(400).json({ error: "Toate câmpurile sunt obligatorii." });
    }

    if (!/^\d+$/.test(telephone.trim())) {
        return res.status(400).json({ error: "Numărul de telefon trebuie să conțină doar cifre." });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
        return res.status(400).json({ error: "Adresa de e-mail nu este validă." });
    }

    const trimmedName = name.trim();
    const trimmedPhone = telephone.trim();
    const trimmedEmail = email.trim().toLowerCase();

    try {
        const escapedName = trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const escapedEmail = trimmedEmail.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

        const existingUser = await userModel.findOne({
            $or: [
                { name: { $regex: new RegExp(`^${escapedName}$`, "i") } },
                { telephone: trimmedPhone },
                { email: { $regex: new RegExp(`^${escapedEmail}$`, "i") } }
            ]
        });

        if (existingUser) {
            if (existingUser.email.toLowerCase() === trimmedEmail) {
                return res.status(409).json({ error: "Această adresă de e-mail este deja folosită." });
            }
            if (existingUser.telephone === trimmedPhone) {
                return res.status(409).json({ error: "Acest număr de telefon este deja folosit." });
            }
            if (existingUser.name.toLowerCase() === trimmedName.toLowerCase()) {
                return res.status(409).json({ error: "Acest nume este deja folosit." });
            }
        }

        const newUser = await userModel.create({
            name: trimmedName,
            telephone: trimmedPhone,
            email: trimmedEmail,
            password: password
        });

        const token = generateToken(newUser);

        res.status(200).json({
            message: "Cont creat cu succes!",
            token,
            user: {
                id: newUser._id,
                name: newUser.name,
                telephone: newUser.telephone,
                email: newUser.email,
                profilePic: newUser.profilePic || "",
                admin: Boolean(newUser.admin)
            }
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la salvarea în baza de date." });
    }
});

app.post("/user-login", async (req, res) => {
    const { email, password } = req.body;

    if (!email || !email.trim() || !password || !password.trim()) {
        return res.status(400).json({ error: "Toate câmpurile sunt obligatorii." });
    }

    const trimmedEmail = email.trim().toLowerCase();

    try {
        const user = await userModel.findOne({ email: trimmedEmail });

        if (!user || user.password !== password) {
            return res.status(401).json({ error: "Email sau parolă incorectă." });
        }

        const token = generateToken(user);

        res.status(200).json({
            message: "Autentificare reușită!",
            token,
            user: {
                id: user._id,
                name: user.name,
                telephone: user.telephone,
                email: user.email,
                profilePic: user.profilePic || "",
                admin: Boolean(user.admin)
            }
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la conectarea cu baza de date." });
    }
});

app.post("/user-reset-password", async (req, res) => {
    const { email, newPassword } = req.body;

    if (!email || !email.trim() || !newPassword || !newPassword.trim()) {
        return res.status(400).json({ error: "Toate câmpurile sunt obligatorii." });
    }

    const trimmedEmail = email.trim().toLowerCase();

    try {
        const user = await userModel.findOne({ email: trimmedEmail });

        if (!user) {
            return res.status(404).json({ error: "Nu există niciun cont asociat cu această adresă de e-mail." });
        }

        if (user.password === newPassword) {
            return res.status(400).json({ error: "Noua parolă nu poate fi identică cu cea veche." });
        }

        user.password = newPassword;
        await user.save();

        res.status(200).json({ message: "Parola a fost schimbată cu succes!" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la actualizarea parolei în baza de date." });
    }
});

app.get("/user-profile", requireAuth, async (req, res) => {
    try {
        const userVlogs = await vlogModel
            .find({ authorId: req.currentUser._id })
            .sort({ createdAt: -1 });

        res.status(200).json({
            user: {
                id: req.currentUser._id,
                name: req.currentUser.name,
                telephone: req.currentUser.telephone,
                email: req.currentUser.email,
                profilePic: req.currentUser.profilePic || "",
                admin: Boolean(req.currentUser.admin)
            },
            vlogs: userVlogs
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea profilului." });
    }
});

app.put("/user-profile", requireAuth, function (req, res) {
    uploadProfilePic(req, res, async function (err) {
        if (err) {
            return res.status(400).json({ error: err.message || "Eroare la încărcarea pozei de profil." });
        }

        const { name } = req.body;

        if (!name || !name.trim()) {
            if (req.file) {
                fs.unlink(req.file.path, function () {});
            }
            return res.status(400).json({ error: "Username-ul este obligatoriu." });
        }

        const trimmedName = name.trim();

        try {
            const escapedName = trimmedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            const existingUser = await userModel.findOne({
                _id: { $ne: req.currentUser._id },
                name: { $regex: new RegExp(`^${escapedName}$`, "i") }
            });

            if (existingUser) {
                if (req.file) {
                    fs.unlink(req.file.path, function () {});
                }
                return res.status(409).json({ error: "Acest username este deja folosit." });
            }

            req.currentUser.name = trimmedName;

            if (req.file) {
                if (req.currentUser.profilePic && req.currentUser.profilePic.includes("/profile_pics/")) {
                    const oldPicName = req.currentUser.profilePic.split("/profile_pics/")[1];
                    const oldPicPath = path.join("profile_pics", oldPicName);
                    if (fs.existsSync(oldPicPath)) {
                        fs.unlink(oldPicPath, function () {});
                    }
                }
                req.currentUser.profilePic = "http://localhost:" + PORT + "/profile_pics/" + req.file.filename;
            }

            await req.currentUser.save();
            await vlogModel.updateMany(
                { authorId: req.currentUser._id },
                { authorName: trimmedName }
            );
            await commentModel.updateMany(
                { authorId: req.currentUser._id },
                {
                    authorName: trimmedName,
                    authorProfilePic: req.currentUser.profilePic || ""
                }
            );

            res.status(200).json({
                message: "Profil actualizat cu succes!",
                user: {
                    id: req.currentUser._id,
                    name: req.currentUser.name,
                    telephone: req.currentUser.telephone,
                    email: req.currentUser.email,
                    profilePic: req.currentUser.profilePic || "",
                    admin: Boolean(req.currentUser.admin)
                }
            });
        } catch (e) {
            console.log(e);
            res.status(500).json({ error: "Eroare la actualizarea profilului." });
        }
    });
});

app.delete("/user-profile", requireAuth, async (req, res) => {
    try {
        const userVlogs = await vlogModel.find({ authorId: req.currentUser._id });
        const userVlogIds = [];

        for (let i = 0; i < userVlogs.length; i++) {
            const vlog = userVlogs[i];
            userVlogIds.push(vlog._id);

            if (vlog.videoUrl && vlog.videoUrl.includes("/uploads/")) {
                const fileName = vlog.videoUrl.split("/uploads/")[1];
                const filePath = path.join("uploads", fileName);
                if (fs.existsSync(filePath)) {
                    fs.unlink(filePath, function () {});
                }
            }
            if (vlog.thumbnail && vlog.thumbnail.includes("/thumbnails/")) {
                const thumbName = vlog.thumbnail.split("/thumbnails/")[1];
                const thumbPath = path.join("thumbnails", thumbName);
                if (fs.existsSync(thumbPath)) {
                    fs.unlink(thumbPath, function () {});
                }
            }
        }

        await commentModel.deleteMany({
            $or: [
                { authorId: req.currentUser._id },
                { vlogId: { $in: userVlogIds } }
            ]
        });

        await vlogModel.deleteMany({ authorId: req.currentUser._id });

        if (req.currentUser.profilePic && req.currentUser.profilePic.includes("/profile_pics/")) {
            const picName = req.currentUser.profilePic.split("/profile_pics/")[1];
            const picPath = path.join("profile_pics", picName);
            if (fs.existsSync(picPath)) {
                fs.unlink(picPath, function () {});
            }
        }

        await userModel.findByIdAndDelete(req.currentUser._id);

        res.status(200).json({ message: "Profilul a fost șters definitiv!" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la ștergerea profilului." });
    }
});

app.get("/tags", async (req, res) => {
    const search = req.query.search ? req.query.search.trim().toLowerCase() : "";

    try {
        const rawTags = await vlogModel.distinct("tags");
        const uniqueTags = [];

        for (let i = 0; i < rawTags.length; i++) {
            const tag = (rawTags[i] || "").trim();
            if (!tag) {
                continue;
            }

            let exists = false;
            for (let j = 0; j < uniqueTags.length; j++) {
                if (uniqueTags[j].toLowerCase() === tag.toLowerCase()) {
                    exists = true;
                    break;
                }
            }

            if (!exists) {
                if (!search || tag.toLowerCase().includes(search)) {
                    uniqueTags.push(tag);
                }
            }
        }

        res.status(200).json({ tags: uniqueTags });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea tag-urilor." });
    }
});

app.get("/vlogs", async (req, res) => {
    try {
        const filter = {};
        const { tags, search } = req.query;

        if (tags && typeof tags === "string" && tags.trim()) {
            const tagList = parseTagsStrtok(tags);
            if (tagList.length > 0) {
                const tagRegexes = [];
                for (let i = 0; i < tagList.length; i++) {
                    const escapedTag = tagList[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
                    tagRegexes.push(new RegExp(`^${escapedTag}$`, "i"));
                }
                filter.tags = { $in: tagRegexes };
            }
        }

        if (search && typeof search === "string" && search.trim()) {
            const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            filter.title = { $regex: new RegExp(escapedSearch, "i") };
        }

        const allVlogs = await vlogModel.find(filter).sort({ createdAt: -1 });
        res.status(200).json({ vlogs: allVlogs });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea vlogurilor." });
    }
});

app.get("/vlogs/top", async (req, res) => {
    try {
        const topVlogs = await vlogModel
            .find()
            .sort({ likes: -1, createdAt: -1 })
            .limit(3);

        res.status(200).json({ vlogs: topVlogs });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea topului de vloguri." });
    }
});

app.get("/vlogs/:id", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        res.status(200).json({ vlog });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea vlogului." });
    }
});

app.post("/vlogs", requireAuth, function (req, res) {
    uploadFields(req, res, async function (err) {
        if (err) {
            return res.status(400).json({ error: err.message || "Eroare la încărcarea fișierelor." });
        }

        let videoFile = null;
        if (req.files && req.files.video && req.files.video.length > 0) {
            videoFile = req.files.video[0];
        }

        let thumbnailFile = null;
        if (req.files && req.files.thumbnail && req.files.thumbnail.length > 0) {
            thumbnailFile = req.files.thumbnail[0];
        }

        if (!videoFile) {
            if (thumbnailFile) {
                fs.unlink(thumbnailFile.path, function () {});
            }
            return res.status(400).json({ error: "Te rog să selectezi un videoclip din calculator." });
        }

        const { title, description, tags } = req.body;

        if (!title || !title.trim()) {
            fs.unlink(videoFile.path, function () {});
            if (thumbnailFile) {
                fs.unlink(thumbnailFile.path, function () {});
            }
            return res.status(400).json({ error: "Te rog să introduci numele videoclipului." });
        }

        let trimmedDescription = "";
        if (description) {
            trimmedDescription = description.trim();
        }

        const parsedTags = parseTagsStrtok(tags);

        const videoUrl = "http://localhost:" + PORT + "/uploads/" + videoFile.filename;
        let thumbnailUrl = "";
        if (thumbnailFile) {
            thumbnailUrl = "http://localhost:" + PORT + "/thumbnails/" + thumbnailFile.filename;
        }

        try {
            const newVlog = await vlogModel.create({
                title: title.trim(),
                description: trimmedDescription,
                videoUrl: videoUrl,
                thumbnail: thumbnailUrl,
                tags: parsedTags,
                authorId: req.currentUser._id,
                authorName: req.currentUser.name
            });

            res.status(201).json({
                message: "Vlog postat cu succes!",
                vlog: newVlog
            });
        } catch (e) {
            console.log(e);
            res.status(500).json({ error: "Eroare la salvarea vlogului în baza de date." });
        }
    });
});

app.put("/vlogs/:id", requireAuth, async (req, res) => {
    const { id } = req.params;
    const { title, description, tags } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    if (!title || !title.trim()) {
        return res.status(400).json({ error: "Numele videoclipului este obligatoriu." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        if (!checkOwnerOrAdmin(vlog.authorId, req.currentUser)) {
            return res.status(403).json({ error: "Nu ai permisiunea să editezi această postare." });
        }

        vlog.title = title.trim();
        if (description !== undefined) {
            vlog.description = description.trim();
        }

        if (tags !== undefined && typeof tags === "string") {
            vlog.tags = parseTagsStrtok(tags);
        }

        await vlog.save();
        res.status(200).json({ message: "Vlog actualizat cu succes!", vlog });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la actualizarea vlogului." });
    }
});

app.post("/vlogs/:id/view", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    try {
        const updatedVlog = await vlogModel.findByIdAndUpdate(
            id,
            { $inc: { views: 1 } },
            { new: true }
        );

        if (!updatedVlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        res.status(200).json({ views: updatedVlog.views, vlog: updatedVlog });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la actualizarea vizualizărilor." });
    }
});

app.post("/vlogs/:id/like", requireAuth, async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        const currentUserId = req.currentUser._id.toString();
        let likedIndex = -1;

        for (let i = 0; i < vlog.likedBy.length; i++) {
            if (vlog.likedBy[i].toString() === currentUserId) {
                likedIndex = i;
                break;
            }
        }

        let isLiked = false;
        if (likedIndex !== -1) {
            vlog.likedBy.splice(likedIndex, 1);
            vlog.likes = Math.max(0, (vlog.likes || 0) - 1);
            isLiked = false;
        } else {
            vlog.likedBy.push(req.currentUser._id);
            vlog.likes = (vlog.likes || 0) + 1;
            isLiked = true;
        }

        await vlog.save();
        res.status(200).json({ vlog: vlog, likes: vlog.likes, isLiked: isLiked });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la actualizarea like-urilor." });
    }
});

app.get("/vlogs/:id/comments", async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        const comments = await commentModel
            .find({ vlogId: id })
            .sort({ createdAt: -1 });

        res.status(200).json({ comments });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea comentariilor." });
    }
});

app.post("/vlogs/:id/comments", requireAuth, async (req, res) => {
    const { id } = req.params;
    const { text } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    if (!text || !text.trim()) {
        return res.status(400).json({ error: "Te rog să scrii un comentariu." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        const newComment = await commentModel.create({
            vlogId: id,
            authorId: req.currentUser._id,
            authorName: req.currentUser.name,
            authorProfilePic: req.currentUser.profilePic || "",
            text: text.trim()
        });

        res.status(201).json({
            message: "Comentariu adăugat cu succes!",
            comment: newComment
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la salvarea comentariului." });
    }
});

app.delete("/vlogs/:id/comments/:commentId", requireAuth, async (req, res) => {
    const { id, commentId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(commentId)) {
        return res.status(400).json({ error: "ID invalid." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        const comment = await commentModel.findOne({ _id: commentId, vlogId: id });
        if (!comment) {
            return res.status(404).json({ error: "Comentariul nu a fost găsit." });
        }

        const isCommentOwnerOrAdmin = checkOwnerOrAdmin(comment.authorId, req.currentUser);
        const isVlogOwner = vlog.authorId.toString() === req.currentUser._id.toString();

        if (!isCommentOwnerOrAdmin && !isVlogOwner) {
            return res.status(403).json({ error: "Nu ai permisiunea să ștergi acest comentariu." });
        }

        await commentModel.findByIdAndDelete(commentId);
        res.status(200).json({ message: "Comentariu șters cu succes!" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la ștergerea comentariului." });
    }
});

app.delete("/vlogs/:id", requireAuth, async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: "ID-ul vlogului este invalid." });
    }

    try {
        const vlog = await vlogModel.findById(id);
        if (!vlog) {
            return res.status(404).json({ error: "Vlogul nu a fost găsit." });
        }

        if (!checkOwnerOrAdmin(vlog.authorId, req.currentUser)) {
            return res.status(403).json({ error: "Nu ai permisiunea să ștergi această postare." });
        }

        await commentModel.deleteMany({ vlogId: id });
        await vlogModel.findByIdAndDelete(id);

        if (vlog.videoUrl && vlog.videoUrl.includes("/uploads/")) {
            const fileName = vlog.videoUrl.split("/uploads/")[1];
            const filePath = path.join("uploads", fileName);
            if (fs.existsSync(filePath)) {
                fs.unlink(filePath, function () {});
            }
        }

        if (vlog.thumbnail && vlog.thumbnail.includes("/thumbnails/")) {
            const thumbName = vlog.thumbnail.split("/thumbnails/")[1];
            const thumbPath = path.join("thumbnails", thumbName);
            if (fs.existsSync(thumbPath)) {
                fs.unlink(thumbPath, function () {});
            }
        }

        res.status(200).json({ message: "Vlog șters cu succes!" });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la ștergerea vlogului." });
    }
});

app.listen(PORT, () => {
    console.log("Port gasit! Initializare conexiune cu baza de date...");
});