// Імпортуємо потрібні модулі
import mysql from 'mysql2';                 // для роботи з MySQL
import express from 'express';              // веб-фреймворк
import bodyParser from 'body-parser';       // для парсингу POST-запитів
import hbs from 'hbs';                      // шаблонізатор Handlebars
import { engine } from 'express-handlebars';// розширені можливості Handlebars
import path from 'path';                    // робота з шляхами
import { fileURLToPath } from 'url';        // для __dirname у ESM
// Отримуємо __dirname у ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Ініціалізуємо Express
const app = express();
// Створюємо парсер для обробки POST форм
const urlencodedParser = bodyParser.urlencoded({ extended: false });

import bcrypt from 'bcrypt';                // для хешування паролів

//захист форм
import csurf from 'csurf'; 
import PDFDocument from 'pdfkit';
import fs from 'fs';



app.use(express.static('img'))

const zagolovok = "Облік конференцій"
global.zagolovok =zagolovok

//авторизація
export const pool = mysql.createPool({
    connectionLimit: 5,
    host: "localhost",
    user: "root",
    database: "konf_node",
    password: ""
});


// Імпорт модулів через import замість require
import cookieParser from 'cookie-parser';      // для роботи з cookie
import session from 'express-session';         // для роботи з сесіями

app.use(cookieParser());
app.use(session({
    secret: 'supersecret',   // рядок для підпису cookie
    resave: false,            // не зберігати сесію, якщо вона не змінювалася
    saveUninitialized: true   // зберігати нову сесію, навіть якщо вона порожня
}));

// Body parser для HTML форм
app.use(bodyParser.urlencoded({ extended: false }));
// (якщо потрібно, можна ще bodyParser.json() для JSON API)
app.use(bodyParser.json());

//захист форм
// CSRF middleware — токен зберігається в сесії
app.use(csurf());

// передаємо токен у всі шаблони
app.use((req, res, next) => {
    res.locals.csrfToken = req.csrfToken();
    next();
});

app.post("/login", function(req, res) {
    const e_mail = req.body.username;
    const parol = req.body.password;

    // Запит до бази даних для отримання користувача за його email
    pool.query(`
        SELECT uchasnyky.e_mail, uchasnyky.parol, uchasnyky.prava
        FROM uchasnyky
        WHERE uchasnyky.e_mail = ?
    `, [e_mail], function(err, data) {
        if (err) {
            console.log(err);
            return res.status(500).send('Помилка сервера');
        }

        if (data.length === 0) {
            // Якщо користувача не знайдено
            return res.status(401).send('Неправильний логін або пароль');
        }

        // Отримуємо знайденого користувача
        const foundUser = data[0];
        
        // Порівнюємо введений пароль з хешованим паролем з бази даних
        bcrypt.compare(parol, foundUser.parol, function(err, isMatch) {
            if (err) {
                console.log(err);
                return res.status(500).send('Помилка порівняння паролів');
            }

            if (isMatch) {
                // Якщо пароль правильний
                req.session.username = foundUser.e_mail;
                global.prava = foundUser.prava;
                
                console.log(req.session.username);
                console.log(global.prava);
                
                res.send(req.session.username); // Відправляємо ім'я користувача
            } else {
                // Якщо пароль неправильний
                return res.status(401).send('Неправильний логін або пароль');
            }
        });
    });
});


app.get("/logout", function(req, res){
    req.session.username =''
    res.redirect("/");
});

//фін авторизація

app.engine("hbs", engine( //налаштування блочної структури
    {
        layoutsDir: path.join(__dirname, 'views'),   // каталог layout
        defaultLayout: 'index',                                 // головний layout
        extname: 'hbs',                                         // розширення файлів
        partialsDir: path.join(__dirname, 'views') 
    }
))
app.set("view engine", "hbs");

app.get("/", function(req, res){
    res.render("start.hbs", {//start.hbs імпортується в index.hbs в параметр {{{body}}}
        zagolovok: zagolovok
    });
});

const PORT = process.env.PORT || 3000 //якщо порт є то його, інакше стаавимо 3000
app.listen(PORT, function(){
    console.log("Сервер");
});

// Імпорт модулів через import замість require
// Виклик функцій для підключення маршрутов або логіки
import kafedry from './kafedry.js';
kafedry(app);

import spivrobitnyky from './spivrobitnyky.js';
spivrobitnyky(app);

import konferentsiyi from './konferentsiyi.js';
konferentsiyi(app);

import uchasnyky from './uchasnyky.js';
uchasnyky(app);


app.get("/konf_top", function(req, res){
    pool.query("SELECT \
    konferentsiyi.nazva_konferentsiyi, \
    DATE_FORMAT(konferentsiyi.data_pochatku,'%d.%m.%Y') AS data_pochatku, \
    DATE_FORMAT(konferentsiyi.data_zakinchennya, '%d.%m.%Y') AS data_zakinchennya, \
    Count(uchasnyky.id_uchasnyky) AS kilkist \
    FROM \
    konferentsiyi \
    Inner Join sektsiyi ON sektsiyi.id_konferentsiyi = konferentsiyi.id_konferentsiyi \
    Inner Join uchasnyky ON uchasnyky.id_sektsiyi = sektsiyi.id_sektsiyi \
    GROUP BY \
    konferentsiyi.nazva_konferentsiyi, \
    konferentsiyi.data_pochatku, \
    konferentsiyi.data_zakinchennya \
    ORDER BY \
    kilkist DESC \
    LIMIT 10", function(err, data) {
        if(err) return console.log(err);
        res.render("konf_top.hbs", {
            konf_top: data,
            zagolovok: zagolovok,
            boostrap_v: true
        });
    });
});


//Звіти 2025
app.get("/rating_kaf", (req, res) => {
  const sql = `
    SELECT
      kafedry.nazva_kafedry,
      COUNT(konferentsiyi.id_konferentsiyi) AS count_k
    FROM kafedry
    LEFT JOIN spivrobitnyky ON spivrobitnyky.id_kafedry = kafedry.id_kafedry
    LEFT JOIN konferentsiyi ON konferentsiyi.id_spivrobitnyky = spivrobitnyky.id_spivrobitnyky
    GROUP BY kafedry.nazva_kafedry
    ORDER BY count_k DESC
    LIMIT 10
  `;

  pool.query(sql, (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).send("Помилка при формуванні PDF-звіту");
    }

    const doc = new PDFDocument({ margin: 40, size: "A4" });

    res.setHeader("Content-Disposition", "attachment; filename=rating_kafedr.pdf");
    res.setHeader("Content-Type", "application/pdf");
    doc.pipe(res);

    doc.registerFont("Arial", "./fonts/arial.ttf");
    doc.font("Arial");

    // Заголовок
    doc.fontSize(18).text("Рейтинг кафедр за кількістю конференцій", { align: "center" });
    doc.moveDown();

    // Початкові координати
    let y = doc.y + 10;
    const col1 = 50;   // №
    const col2 = 100;  // Назва кафедри
    const col3 = 450;  // Кількість конференцій

    // 🟩 Шапка таблиці
    doc.fontSize(12).text("№", col1, y);
    doc.text("Назва кафедри", col2, y);
    doc.text("Кількість конференцій", col3, y);

    // Додаємо трохи відступу перед лінією
    y += 40;
    doc.moveTo(50, y).lineTo(550, y).stroke();
    y += 10;

    // 🟨 Дані таблиці
    let index = 1;
    rows.forEach((row) => {
      doc.text(index.toString(), col1, y);
      doc.text(row.nazva_kafedry, col2, y, { width: 330 });
      doc.text(row.count_k.toString(), col3, y, { align: "right", width: 80 });
      y += 20;

      // Перехід на нову сторінку при потребі
      if (y > 750) {
        doc.addPage();
        y = 50;
      }

      index++;
    });

    //діаграма
// Початок координат для діаграми
const chartX = 50;
const chartY = y + 20; // y після таблиці
const chartWidth = 400;
const chartHeight = 200;

// Знаходимо максимальне значення для масштабування
const maxCount = Math.max(...rows.map(r => r.count_k));

// Малюємо стовпчики
rows.forEach((row, i) => {
  const barWidth = 30;
  const barHeight = (row.count_k / maxCount) * chartHeight;
  const x = chartX + i * (barWidth + 15); // 15 — відступ між стовпчиками
  const yBar = chartY + (chartHeight - barHeight);

  // Встановлюємо сірий колір
  doc.fillColor('#808080'); // сірий колір

  // Для штрихованого стовпчика
  doc.save();                // зберігаємо стан
  doc.dash(2, { space: 2 }); // штрихи: 2px лінія, 2px проміжок
  doc.rect(x, yBar, barWidth, barHeight).fill();
  doc.undash();              // скасовуємо штрихування
  doc.restore();             // відновлюємо стан

  // Підпис під стовпчиком
  doc.fillColor('black')
     .fontSize(10)
     .text(row.nazva_kafedry, x, chartY + chartHeight + 5, { width: barWidth, align: 'center' });

  // Значення зверху стовпчика
  doc.text(row.count_k.toString(), x, yBar - 12, { width: barWidth, align: 'center' });
});

// Оновлюємо y після діаграми для наступного контенту
y = chartY + chartHeight + 30;

    //кін діаграма
    
    doc.end();
  });
});
