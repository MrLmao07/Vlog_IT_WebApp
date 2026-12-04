import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"])

import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import jwt from "jsonwebtoken"
import multer from "multer"
import fs from "node:fs"
import path from "node:path"

const app = express();
const PORT = 6969;
const JWT_SECRET = process.env.JWT_SECRET || "cheie_secreta_vlog_it_2026_nu_o_publica";

if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static("uploads"));

mongoose.connect("mongodb+srv://octavian2007oti_db_user:g4qOrzKhq6Hj7WX4@workshop.yysu48f.mongodb.net/").then(() => {
    console.log("Conectare la baza de date reusita!");
}).catch((e) => {
    console.log(e);
});

const userSchema = new mongoose.Schema({
    name: String,
    telephone: String,
    email: String,
    password: String,
    admin: { type: Boolean, default: false }
});

const userModel = mongoose.model('users', userSchema);

const vlogSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, default: "" },
    videoUrl: { type: String, required: true },
    tags: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    authorName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const vlogModel = mongoose.model('vlogs', vlogSchema);

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/");
    },
    filename: function (req, file, cb) {
        const cleanFileName = file.originalname.replace(/\s+/g, "_");
        cb(null, Date.now() + "-" + cleanFileName);
    }
});

function videoFileFilter(req, file, cb) {
    if (file.mimetype && file.mimetype.startsWith("video/")) {
        cb(null, true);
    } else {
        cb(new Error("Poți încărca doar fișiere video!"), false);
    }
}

const upload = multer({
    storage: storage,
    fileFilter: videoFileFilter
});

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

    if (!name?.trim() || !telephone?.trim() || !email?.trim() || !password?.trim()) {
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

    if (!email?.trim() || !password?.trim()) {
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

    if (!email?.trim() || !newPassword?.trim()) {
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
                admin: Boolean(req.currentUser.admin)
            },
            vlogs: userVlogs
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la încărcarea profilului." });
    }
});

app.post("/vlogs", requireAuth, function (req, res) {
    upload.single("video")(req, res, async function (err) {
        if (err) {
            return res.status(400).json({ error: err.message || "Eroare la încărcarea videoclipului." });
        }

        if (!req.file) {
            return res.status(400).json({ error: "Te rog să selectezi un videoclip din calculator." });
        }

        const { title, description, tags } = req.body;

        if (!title || !title.trim()) {
            fs.unlink(req.file.path, function () {});
            return res.status(400).json({ error: "Te rog să introduci numele videoclipului." });
        }

        let trimmedDescription = "";
        if (description) {
            trimmedDescription = description.trim();
        }

        let parsedTags = [];
        if (tags && typeof tags === "string") {
            const rawParts = tags.split(",");
            for (let i = 0; i < rawParts.length; i++) {
                const cleanTag = rawParts[i].trim();
                if (cleanTag) {
                    parsedTags.push(cleanTag);
                }
            }
        }

        const videoUrl = "http://localhost:" + PORT + "/uploads/" + req.file.filename;

        try {
            const newVlog = await vlogModel.create({
                title: title.trim(),
                description: trimmedDescription,
                videoUrl: videoUrl,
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
            const parsedTags = [];
            const rawParts = tags.split(",");
            for (let i = 0; i < rawParts.length; i++) {
                const cleanTag = rawParts[i].trim();
                if (cleanTag) {
                    parsedTags.push(cleanTag);
                }
            }
            vlog.tags = parsedTags;
        }

        await vlog.save();
        res.status(200).json({ message: "Vlog actualizat cu succes!", vlog });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la actualizarea vlogului." });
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

        await vlogModel.findByIdAndDelete(id);

        if (vlog.videoUrl && vlog.videoUrl.includes("/uploads/")) {
            const fileName = vlog.videoUrl.split("/uploads/")[1];
            const filePath = path.join("uploads", fileName);
            if (fs.existsSync(filePath)) {
                fs.unlink(filePath, function () {});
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