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

//захист форм
//import csurf from 'csurf'; 
//const csrfProtection = csurf({ cookie: true });
//app.use(csrfProtection);

const zagolovok=global.zagolovok
import { pool } from './index.js';

export default function(app) {
    
    app.get("/kafedry", function(req, res){
        if (req.session.username) {
        pool.query("SELECT\n" +
            "kafedry.id_kafedry,\n" +
            "kafedry.nazva_kafedry,\n" +
            "kafedry.roztashuvannya\n" +
            "FROM\n" +
            "kafedry\n", function(err, data) {
            if(err) return console.log(err);
            res.render("kafedry.hbs", {
                kafedry: data,
                zagolovok: zagolovok
            });
        });
    } else {
        res.redirect("/"); //якщо неавторизувався до перехід до головної сторінки
    }
    
    
    });
    
    app.get("/create", (req, res) => {
    if (req.session.username && global.prava=='admin') {
        res.render("create.hbs", {
            zagolovok: zagolovok
        });
    } else {
        res.redirect("/kafedry");
    }
});
    
    app.post("/create", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400); //перевірка чи існує тіло запиту (req.body)
        const nazva_kafedry = req.body.nazva_kafedry;
        const roztashuvannya = req.body.roztashuvannya;
        pool.query("INSERT INTO kafedry (nazva_kafedry, roztashuvannya) VALUES (?,?)", 
        [nazva_kafedry, roztashuvannya], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/kafedry");
        });
    });
    
    app.get("/edit/:id_kafedry", function(req, res){
        const id_kafedry = req.params.id_kafedry;
        pool.query("SELECT\n" +
            "kafedry.id_kafedry,\n" +
            "kafedry.nazva_kafedry,\n" +
            "kafedry.roztashuvannya\n" +
            "FROM\n" +
            "kafedry WHERE id_kafedry=?", [id_kafedry], function(err, data) {
            if(err) return console.log(err);
            res.render("edit.hbs", {
                kafedry: data[0],
                zagolovok: zagolovok
            });
        });
    });
    
    
    //put замість post - тут ще не перероблено
    app.post("/edit", urlencodedParser, function (req, res) {
    
        if(!req.body) return res.sendStatus(400);
        const nazva_kafedry = req.body.nazva_kafedry;
        const roztashuvannya = req.body.roztashuvannya;
        const id_kafedry = req.body.id_kafedry;
    
        pool.query("UPDATE kafedry SET nazva_kafedry=?, roztashuvannya=? WHERE id_kafedry=?", 
        [nazva_kafedry, roztashuvannya, id_kafedry], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/kafedry");
        });
    });
    
    //delete замість post
    app.post("/delete/:id_kafedry", function(req, res){
    
        const id_kafedry = req.params.id_kafedry;
        pool.query("DELETE FROM kafedry WHERE id_kafedry=?", [id_kafedry], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/kafedry");
        });
    });

}
    