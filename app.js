const express = require('express');
const multer = require('multer');
const path = require('path');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();

// Inițializăm aplicația Express
const app = express();

// Conectăm sau creăm baza de date SQLite
const db = new sqlite3.Database('./userDatabase.db', (err) => {
    if (err) {
        return console.error(err.message);
    }
    console.log('Connected to the SQLite database.');
});

// Creăm tabelul de utilizatori dacă nu există deja
db.run(`
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT UNIQUE,
        password TEXT,
        firstName TEXT,
        lastName TEXT,
        displayName TEXT,
        websiteUrl TEXT,
        profilePic TEXT
    )
`);

// Configurare pentru încărcarea imaginilor
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'profile/');
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

// Setăm body-parser pentru a prelua datele din formular
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Ruta către pagina de înregistrare
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '/views/index.html'));
});

// Ruta pentru trimiterea formularului
app.post('/register', upload.single('profilePic'), (req, res) => {
    // Preluăm datele din formular
    const { username, email, password, firstName, lastName, displayName, websiteUrl } = req.body;
    const profilePic = req.file ? req.file.filename : null;

    // Salvăm datele utilizatorului în baza de date
    const query = `
        INSERT INTO users (username, email, password, firstName, lastName, displayName, websiteUrl, profilePic)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    db.run(query, [username, email, password, firstName, lastName, displayName, websiteUrl, profilePic], function(err) {
        if (err) {
            console.error(err.message);
            res.send('Error saving user to the database.');
        } else {
            res.send('User registered successfully!');
        }
    });
});

// Pornim serverul
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
