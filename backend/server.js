import dns from "node:dns"
dns.setServers(["8.8.8.8", "1.1.1.1"])

import express from "express"
import mongoose from "mongoose"
import cors from "cors"

const app = express();
const PORT = 6969;

app.use(cors());
app.use(express.json());

mongoose.connect("mongodb+srv://octavian2007oti_db_user:g4qOrzKhq6Hj7WX4@workshop.yysu48f.mongodb.net/").then(() => {
    console.log("Conectare la baza de date reusita!");
}).catch((e) => {
    console.log(e);
})

const userSchema = new mongoose.Schema({
    name: String,
    telephone: String,
    email: String,
    password: String,
})

const userModel = mongoose.model('users', userSchema);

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

        await userModel.create({
            name: trimmedName,
            telephone: trimmedPhone,
            email: trimmedEmail,
            password: password
        });

        res.status(200).send();
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la salvarea în baza de date." });
    }
})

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

        res.status(200).json({
            message: "Autentificare reușită!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la conectarea cu baza de date." });
    }
});

app.listen(PORT, () => {
    console.log("Port gasit! Initializare conexiune cu baza de date...");
})