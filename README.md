# Vlog IT — Aplicație Web de Video Sharing

**Vlog IT** este o aplicație web full-stack construită cu **React** (frontend) și **Node.js / Express / MongoDB Atlas** (backend). Utilizatorii își pot crea cont, se pot autentifica securizat prin JWT, își pot personaliza profilul, pot încărca videoclipuri cu thumbnail-uri personalizate (inclusiv prin drag & drop), pot aprecia și comenta vloguri și le pot filtra după titlu sau tag-uri.

---

## 1. Cum se rulează aplicația

### Pasul 1: Pornirea Backend-ului

1. Deschide un terminal și navighează în folderul de backend:
   ```bash
   cd backend
   ```
2. Instalează dependențele necesare (`express`, `mongoose`, `cors`, `jsonwebtoken`, `multer`):
   ```bash
   npm install
   ```
3. Pornește serverul (va rula pe portul `6969`):
   ```bash
   npm run bd
   ```
   > **Notă:** La pornire, serverul creează automat folderele locale `uploads/`, `thumbnails/` și `profile_pics/` (dacă nu există deja), se conectează la MongoDB Atlas și rulează o verificare automată pentru curățarea eventualelor date orfane (vlog-uri și comentarii ale utilizatorilor șterși).

### Pasul 2: Pornirea Frontend-ului

1. Deschide un al doilea terminal și navighează în folderul de frontend:
   ```bash
   cd frontend
   ```
2. Instalează dependențele (`react`, `react-dom`, `react-router-dom`):
   ```bash
   npm install
   ```
3. Pornește aplicația Vite:
   ```bash
   npm run dev
   ```
4. Accesează în browser adresa afișată în terminal (de regulă `http://localhost:5173`).

---

## 2. Task-uri și Bonusuri Implementate

### Funcționalități de bază

- **Homepage:** Pagină de întâmpinare responsive (desktop, tabletă, mobil) cu logo-ul central _Vlog IT_, ribbon-ul informativ din al doilea ecran și link-urile către rețelele sociale.
- **Header / Navbar Stateful:** Prezent pe toate paginile; afișează `Login` și `Register` pentru vizitatori, iar pentru utilizatorii autentificați le înlocuiește cu `Profil` și `Logout`. Evidențiază pagina activă și integrează o bară de `Search` interactivă cu sugestii live.
- **Register (`/signup`):** Formular cu validări pe frontend și backend (câmpuri obligatorii, doar cifre la telefon, format valid de email, parolă confirmată și verificare de unicitate în baza de date pentru nume, telefon și email).
- **Login (`/signin`):** Autentificare pe bază de email și parolă, salvare sesiune în `localStorage` prin JWT și redirecționare automată către pagina de profil.
- **Authorization:** Protecția rutelor private (`/vlogs`, `/profile`, `/post-vlog`) în frontend și verificarea token-ului + a permisiunilor (owner sau admin) pe backend folosind coduri HTTP corespunzătoare (`401`, `403`, `404`, `409`).
- **Profile (`/profile`):** Card cu informațiile contului (nume, email, telefon, badge `ADMIN`, poză de profil) și grid responsive cu vlogurile postate de utilizator.
- **Adding New Vlog (`/post-vlog`):** Formular pentru publicarea vlogurilor cu titlu, descriere și tag-uri.
- **Leaderboard (`MOST LIKED`):** Secțiune dedicată în pagina principală de vloguri care afișează top 3 cele mai apreciate videoclipuri, sortate descrescător după numărul de like-uri.
- **Liking Vlogs:** Sistem de like/unlike cu schimbare vizuală instantă a iconiței și persistență în baza de date.
- **Filtering Vlogs & Search:** Căutare live după titlu cu sugestii și filtrare multi-tag pe principiul **OR** (afișează postările care conțin cel puțin unul dintre tag-urile selectate), cu posibilitatea adăugării și eliminării rapide a filtrelor.

### Bonusuri și funcționalități extra realizate

- **Bonus — Forgot Password:** Card dedicat în pagina de Sign In prin care utilizatorul își poate reseta parola pe baza adresei de email (`POST /user-reset-password`), cu validare să nu refolosească parola veche.
- **Bonus — Privilegii de Admin:** Conturile cu `admin: true` primesc un badge distinctiv pe profil și au dreptul de a edita sau șterge **orice** postare și **orice** comentariu din aplicație.
- **Bonus — Editare și Ștergere Vloguri Proprii + Editare Profil:** Din pagina de profil, utilizatorul își poate edita sau șterge propriile vloguri, își poate actualiza username-ul și poza de profil sau își poate șterge definitiv contul.
- **Bonus — Upload Video & Thumbnail + Drag & Drop:** Încărcarea fișierelor video și a imaginilor placeholder direct din calculator, atât prin selecție clasică, cât și prin drag & drop, cu previzualizare înainte de postare.
- **Extra — Player Video Modal, Vizualizări și Comentarii:** Click-ul pe orice vlog deschide un modal cu player video, incrementează automat contorul de vizualizări (`views`) și oferă o secțiune completă de comentarii (listare, adăugare și ștergere).

---

## 3. Arhitectura Aplicației și Cum Funcționează în Cod

### Interdependența Frontend – Backend – Bază de Date

- **Sincronizarea căutării între pagini:** Bara de `Search` din Navbar funcționează unitar pe toate paginile. Dacă utilizatorul caută un titlu din `Homepage`, `Profile` sau `PostVlog`, este redirecționat către `/vlogs?search=<termen>`, iar `VlogsPage` citește parametrul prin `useSearchParams` și aplică filtrul imediat.
- **Actualizări în cascadă (Consistency):** Când un utilizator își modifică username-ul sau poza de profil (`PUT /user-profile`), backend-ul actualizează automat atât documentul din colecția `users`, cât și câmpurile `authorName` și `authorProfilePic` din toate vlogurile și comentariile asociate lui.
- **Curățarea resurselor la ștergere:** La ștergerea unui vlog (`DELETE /vlogs/:id`) sau a unui cont (`DELETE /user-profile`), serverul șterge în cascadă comentariile aferente din MongoDB și elimină de pe disc fișierele fizice (`uploads/`, `thumbnails/`, `profile_pics/`) folosind `fs.unlink`. În plus, funcția `cleanupOrphanedData()` rulează la pornirea serverului pentru a elimina eventualele înregistrări rămase fără autor.

### Gestionarea Sesiunii cu `localStorage` și `JWT`

Pentru autentificare și menținerea sesiunii între refresh-uri am implementat fluxul bazat pe **JSON Web Tokens (JWT)**, urmând bunele practici din documentația studiată (_JWT — GeeksforGeeks_ și _Traefik Enterprise: JWT Authentication_):

1. **Generare și Stocare:** La înregistrare (`POST /user-post`) sau autentificare (`POST /user-login`), backend-ul semnează un token cu `jwt.sign({ id, admin }, JWT_SECRET, { expiresIn: "7d" })`. Frontend-ul salvează în `localStorage` cheia `token`, obiectul serializat `user` și flag-ul `isLoggedIn`.
2. **Protecția Rutelor în Frontend (`ProtectedRoute.jsx`):** Rutele `/vlogs`, `/profile` și `/post-vlog` sunt învelite într-o componentă `ProtectedRoute` care verifică existența token-ului în `localStorage`. Dacă lipsește, utilizatorul este redirecționat instant către `/signin`.
3. **Validarea pe Backend (`requireAuth`):** Toate rutele protejate primesc header-ul `Authorization: Bearer <token>`. Middleware-ul `requireAuth` verifică semnătura token-ului cu `jwt.verify` și reîncarcă utilizatorul din MongoDB (`req.currentUser`), astfel încât eventualele modificări de rol (`admin`) să se reflecte imediat, fără a aștepta expirarea token-ului. Dacă token-ul lipsește sau a expirat, serverul răspunde cu `401 Unauthorized`, iar frontend-ul golește `localStorage` și redirecționează spre login.

### Controlul Accesului (`checkOwnerOrAdmin`) și Coduri de Status HTTP

Pentru acțiunile sensibile (`PUT /vlogs/:id`, `DELETE /vlogs/:id`, `DELETE /vlogs/:id/comments/:commentId`), middleware-ul `requireAuth` este completat de funcția `checkOwnerOrAdmin(resourceAuthorId, currentUser)`:

- Permite operația doar dacă `resourceAuthorId` coincide cu `_id`-ul utilizatorului logat **sau** dacă `currentUser.admin === true` (iar la comentarii, și dacă utilizatorul este autorul vlogului pe care s-a comentat).
- Dacă utilizatorul este autentificat, dar nu deține resursa și nu este admin, serverul returnează **`403 Forbidden`**.
- Pe întreg API-ul sunt folosite status codes semantice: `200 OK`, `201 Created` (creare vlog/comentariu), `400 Bad Request` (validări eșuate sau `ObjectId` invalid), `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict` (email, telefon sau nume deja existente în baza de date) și `500 Internal Server Error`.

### Încărcarea Fișierelor Media cu `Multer`

Deoarece videoclipurile, thumbnail-urile și pozele de profil sunt încărcate direct de pe dispozitivul utilizatorului:

- În frontend, formularele construiesc un obiect `FormData` în care atașează fișierele selectate (prin `<input type="file">` ascuns sau prin evenimentele `onDragOver` / `onDrop`) alături de datele text.
- Pe backend, `multer.diskStorage` direcționează automat fișierele în funcție de `fieldname`: `video` în `uploads/`, `thumbnail` în `thumbnails/` și `profilePic` în `profile_pics/`, prefixând numele cu `Date.now()` pentru a evita suprascrierile.
- `mediaFileFilter` validează tipul MIME (`video/*` pentru vloguri, `image/*` pentru thumbnail-uri și avatare). Dacă validarea câmpurilor text eșuează după încărcarea fișierelor, serverul șterge automat fișierele temporare de pe disc.
- Folderele `uploads/`, `thumbnails/` și `profile_pics/` sunt excluse din repository prin `.gitignore` pentru a menține istoricul Git curat.

### Structura Bazei de Date (MongoDB Atlas & Mongoose)

1. **`users`:** `name`, `telephone`, `email`, `password`, `profilePic`, `admin` (Boolean, default `false`).
2. **`vlogs`:** `title`, `description`, `videoUrl`, `thumbnail`, `tags` (`[String]`), `views` (incrementat atomic cu `$inc: { views: 1 }`), `likes`, `likedBy` (`[ObjectId]` — previne like-urile multiple de la același cont și permite toggle persistent), `authorId`, `authorName`, `createdAt`. 3. **`comments`:** `vlogId`, `authorId`, `authorName`, `authorProfilePic`, `text`, `createdAt`. **Logica de Tag-uri și Filtrare OR:** - La postare sau editare, funcția `parseTagsStrtok` împarte șirul de tag-uri după spații și virgule, eliminând duplicatele (case-insensitive). - Endpoint-ul `GET /vlogs` suportă filtrarea după tag-uri (`?tags=tag1,tag2`) folosind operatorul MongoDB `$in` cu expresii regulate case-insensitive (`^tag$`), implementând exact logica **OR** cerută. ### Referință Rapidă a Rutelor API **Autentificare & Profil:** - `POST /user-post` _(Public)_ — Înregistrare cont nou și generare token JWT. - `POST /user-login` _(Public)_ — Autentificare utilizator și generare token JWT. - `POST /user-reset-password` _(Public)_ — Resetare parolă (_Forgot Password_). - `GET /user-profile` _(JWT)_ — Returnează datele profilului și vlogurile postate de utilizatorul curent. - `PUT /user-profile` _(JWT)_ — Actualizează username-ul și poza de profil. - `DELETE /user-profile` _(JWT)_ — Șterge definitiv contul, postările, comentariile și fișierele asociate. **Vloguri & Filtrare:** - `GET /tags` _(Public)_ — Returnează toate tag-urile unice disponibile (suportă `?search=`). - `GET /vlogs` _(Public)_ — Listează vlogurile (suportă filtrare `?tags=` cu logică OR și `?search=` după titlu). - `GET /vlogs/top` _(Public)_ — Returnează primele 3 vloguri sortate descrescător după numărul de like-uri. - `GET /vlogs/:id` _(Public)_ — Returnează detaliile unui vlog individual. - `POST /vlogs` _(JWT)_ — Încarcă un vlog nou (`video` + `thumbnail`). - `PUT /vlogs/:id` _(Owner / Admin)_ — Editează titlul, descrierea și tag-urile unui vlog. - `DELETE /vlogs/:id` _(Owner / Admin)_ — Șterge un vlog, comentariile și fișierele acestuia. **Interacțiuni (Vizualizări, Like-uri, Comentarii):** - `POST /vlogs/:id/view` _(Public)_ — Incrementează atomic contorul de vizualizări (`$inc`).

- `POST /vlogs/:id/like` _(JWT)_ — Adaugă sau retrage like-ul utilizatorului curent.
- `GET /vlogs/:id/comments` _(Public)_ — Listează comentariile unui vlog.
- `POST /vlogs/:id/comments` _(JWT)_ — Adaugă un comentariu nou la un vlog.
- `DELETE /vlogs/:id/comments/:commentId` _(Owner / Vlog Owner / Admin)_ — Șterge un comentariu.

### UI/UX și Responsive Design

- Interfața respectă design-ul din Figma și este adaptată prin media queries pentru trei praguri: **Desktop** (`> 1180px`), **Tabletă / 1x1** (`<= 1180px`) și **Telefon** (`<= 600px`).
- Pe mobil, barele de navigare folosesc un meniu hamburger animat, iar în pagina principală de vloguri listele se transformă în carusele interactive cu săgeți de navigare.
- În formularele de autentificare am rezolvat problema stilului implicit de _browser autocomplete_ (care acoperea fundalul albastru cu o casetă albă) printr-o tranziție CSS cu întârziere mare pe `:-webkit-autofill`.

---

## 4. Ce am învățat în aceste 3 săptămâni

- **Workflow-ul complet Full-Stack:** Am înțeles cum se leagă cap-coadă o aplicație modernă — de la transpunerea unui layout din Figma în componente React responsive, până la construirea unui API REST în Express, conectarea la o bază de date în cloud și gestionarea versiunilor pe GitHub (inclusiv folosirea `.gitignore` pentru fișierele media mari).
- **React avansat:** Am aprofundat gestionarea stării și a ciclului de viață cu `useState`, `useEffect` și `useRef` (pentru închiderea dropdown-urilor la click exterior sau pe tasta `Escape`), rutarea cu `react-router-dom` (`useNavigate`, `useSearchParams`, rute protejate cu `ProtectedRoute`), actualizările optimiste în interfață (la like-uri și vizualizări) și trimiterea fișierelor prin `FormData`.
- **Dezvoltare Backend cu Node.js și Express:** Am învățat să structurez rute REST, să scriu middleware-uri reutilizabile pentru autentificare și autorizare, să validez datele primite de la client și să returnez coduri de status HTTP corecte pentru fiecare scenariu.
- **MongoDB, MongoDB Atlas și Postman:** Am învățat să modelez scheme și relații între colecții în Mongoose (`ObjectId`, referințe), să scriu interogări cu operatori precum `$in`, `$regex`, `$nin` și `$inc`, să administrez cluster-ul din MongoDB Atlas și să testez rutele API în Postman înainte de a le integra în frontend.
- **Securitate și Autentificare cu JWT:** Pornind de la resursele primite de la mentor (_GeeksforGeeks_ și _Traefik Enterprise_), am înțeles cum funcționează autentificarea stateless cu JSON Web Tokens, cum se transmite token-ul în header-ul `Authorization: Bearer` și cum se separă permisiunile între un utilizator obișnuit și un administrator.
- **Gestionarea fișierelor cu Multer:** Am învățat cum funcționează încărcarea de tip `multipart/form-data`, cum se configurează stocarea pe disc pentru mai multe tipuri de fișiere simultan (`video` și `thumbnail`), cum se filtrează tipurile MIME și cum se gestionează curățarea fișierelor de pe server cu modulul `fs`.

---

## 5. Dificultăți și Experiență

### Dificultăți întâmpinate

- **Construirea backend-ului de la zero:** O mare dificultate a reprezentat-o partea de backend, deoarece nu am mai lucrat cu așa ceva până acum și nu am implementat niciodată pe cont propriu o soluție server-side. În trecut am folosit doar Firebase, care automatiza o bună parte din logica de backend, așa că a trebuit să învăț din mers cum funcționează comunicarea client-server, rutele, middleware-urile și stocarea datelor.
- **Personalizarea conținutului în funcție de utilizatorul logat:** O altă provocare a fost să îmi dau seama cum să filtrez și să afișez pe site doar videoclipurile care aparțin unui anumit utilizator în pagina de profil. Cu ajutorul mentorului am înțeles și implementat soluția bazată pe JWT, reușind să leg sesiunea utilizatorului de cererile către baza de date. Fără îndrumarea mentorului nu m-aș fi descurcat la niciuna dintre aceste două etape.

### Experiența per ansamblu

- Mi-a plăcut foarte mult și mi s-a părut extrem de interesant să lucrez la un asemenea proiect de unul singur, văzând cum fiecare componentă prinde contur pas cu pas.
- Faptul că am abordat totul individual, fără colegi de echipă cu care să împart responsabilitățile, mi-a arătat cât de valoroasă este colaborarea într-o echipă la un proiect real.
- Deși m-am simtit puțin presat de timp, dat fiind faptul că această probă s-a suprapus cu perioada de parțiale de la facultate, mi-a făcut o reală plăcere să lucrez la aplicație și sunt încrezător că am reușit să realizez un produs bun și calitativ.
