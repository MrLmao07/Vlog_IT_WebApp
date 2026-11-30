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

    try {
        await userModel.create({
            name: name.trim(),
            telephone: telephone.trim(),
            email: email.trim(),
            password: password
        });

        res.status(200).send();
    } catch (e) {
        console.log(e);
        res.status(500).json({ error: "Eroare la salvarea în baza de date." });
    }
})

app.listen(PORT, () => {
    console.log("Port gasit! Initializare conexiune cu baza de date...");
})