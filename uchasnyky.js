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


    app.get("/uchasnyky/:id_konferentsiyi/:nazva_konferentsiyi", function(req, res){
        const id_konferentsiyi = req.params.id_konferentsiyi;
        const nazva_konferentsiyi = req.params.nazva_konferentsiyi;
        pool.query("SELECT \
        uchasnyky.id_uchasnyky, \
        uchasnyky.id_konferentsiyi, \
        uchasnyky.id_mistsya_prozhyvannya, \
        uchasnyky.pib, \
        uchasnyky.e_mail, \
        uchasnyky.telefon, \
        uchasnyky.stupin, \
        uchasnyky.zvannia, \
        uchasnyky.tema, \
        uchasnyky.prozhyvannia, \
        concat(mistsya_prozhyvannya.typ_prozhyvannya, ' ', mistsya_prozhyvannya.nazva_prozhyvannya) AS mistsya_prozhyvannya \
        FROM \
        uchasnyky \
        Inner Join mistsya_prozhyvannya ON uchasnyky.id_mistsya_prozhyvannya = mistsya_prozhyvannya.id_mistsya_prozhyvannya \
        WHERE uchasnyky.id_konferentsiyi=? ORDER BY pib", [id_konferentsiyi], function(err, data) {
            if(err) return console.log(err);
            res.render("uchasnyky.hbs", {
                uchasnyky: data,
                nazva_konferentsiyi: nazva_konferentsiyi,
                id_konferentsiyi: id_konferentsiyi,
                zagolovok: zagolovok
            });
        });
    });



    app.get("/uchasnyky_create/:id_konferentsiyi/:nazva_konferentsiyi", function(req, res){
        const id_konferentsiyi = req.params.id_konferentsiyi;
        const nazva_konferentsiyi = req.params.nazva_konferentsiyi; 
        pool.query("SELECT id_mistsya_prozhyvannya, concat(typ_prozhyvannya, ' ', nazva_prozhyvannya) \
        AS mistsya_prozhyvannya_nazva FROM mistsya_prozhyvannya ORDER BY mistsya_prozhyvannya_nazva", function(err, data) {
            if(err) return console.log(err);
            res.render("uchasnyky_create.hbs", {
                mistsya_prozhyvannya: data,
                id_konferentsiyi: id_konferentsiyi,
                nazva_konferentsiyi: nazva_konferentsiyi,
                zagolovok: zagolovok
            });
        });
    });

    app.post("/uchasnyky_create", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
        const id_konferentsiyi = req.body.id_konferentsiyi;
        const id_mistsya_prozhyvannya = req.body.id_mistsya_prozhyvannya;
        const pib = req.body.pib;
        const e_mail = req.body.e_mail;
        const telefon = req.body.telefon;
        const stupin = req.body.stupin;
        const zvannia = req.body.zvannia;
        const tema = req.body.tema;
        const prozhyvannia2 = req.body.prozhyvannia;
        const nazva_konferentsiyi = req.body.nazva_konferentsiyi;
        const s = "/uchasnyky/"+id_konferentsiyi+"/"+nazva_konferentsiyi;
        if (prozhyvannia2=="on") {
            prozhyvannia=true;
        }
        else {
            prozhyvannia=false;
        }
        pool.query("INSERT INTO `uchasnyky` (`id_konferentsiyi`, `id_mistsya_prozhyvannya`, `pib`, \
        `e_mail`, `telefon`, `stupin`, `zvannia`, `tema`, `prozhyvannia`) VALUES (?,?,?,?,?,?,?,?,?)", 
        [id_konferentsiyi, id_mistsya_prozhyvannya, pib, e_mail, 
            telefon, stupin, zvannia, tema, prozhyvannia], function(err, data) {
            if(err) return console.log(err);
            res.redirect(s);
        });
    });


    app.get("/uchasnyky_edit/:id_uchasnyky/:id_konferentsiyi/:nazva_konferentsiyi/:prozhyvannia", function(req, res){
        const id_uchasnyky = req.params.id_uchasnyky;
        const id_konferentsiyi = req.params.id_konferentsiyi;
        const nazva_konferentsiyi = req.params.nazva_konferentsiyi;
        const prozhyvannia2 = req.params.prozhyvannia;
        if (prozhyvannia2==1) {
            prozhyvannia="checked";
        }
        else {
            prozhyvannia="";
        }
        pool.query("SELECT \
        uchasnyky.id_uchasnyky, \
        uchasnyky.id_konferentsiyi, \
        uchasnyky.id_mistsya_prozhyvannya, \
        uchasnyky.pib, \
        uchasnyky.e_mail, \
        uchasnyky.telefon, \
        uchasnyky.stupin, \
        uchasnyky.zvannia, \
        uchasnyky.tema, \
        uchasnyky.prozhyvannia \
        FROM \
        uchasnyky \
        WHERE \
        id_uchasnyky= ?", [id_uchasnyky], function(err, data) {
            if(err) return console.log(err);

            pool.query("SELECT id_mistsya_prozhyvannya, concat(typ_prozhyvannya, ' ', nazva_prozhyvannya) \
            AS mistsya_prozhyvannya_nazva \
            FROM mistsya_prozhyvannya ORDER BY mistsya_prozhyvannya_nazva", function(err, data2) {
            if(err) return console.log(err);
            res.render("uchasnyky_edit.hbs", {
                uchasnyky: data[0],
                mistsya_prozhyvannya: data2,
                id_konferentsiyi: id_konferentsiyi,
                nazva_konferentsiyi: nazva_konferentsiyi,
                prozhyvannia: prozhyvannia,
                zagolovok: zagolovok
            });
        });
        });
    });

    app.post("/uchasnyky_edit", urlencodedParser, function (req, res) {
    
        if(!req.body) return res.sendStatus(400);
        const id_konferentsiyi = req.body.id_konferentsiyi;
        const id_mistsya_prozhyvannya = req.body.id_mistsya_prozhyvannya;
        const pib = req.body.pib;
        const e_mail = req.body.e_mail;
        const telefon = req.body.telefon;
        const stupin = req.body.stupin;
        const zvannia = req.body.zvannia;
        const tema = req.body.tema;
        const prozhyvannia2 = req.body.prozhyvannia;
        if (prozhyvannia2=="on") {
            prozhyvannia=true;
        }
        else {
            prozhyvannia=false;
        }
        const id_uchasnyky = req.body.id_uchasnyky;
        const nazva_konferentsiyi = req.body.nazva_konferentsiyi;
        const s = "/uchasnyky/"+id_konferentsiyi+"/"+nazva_konferentsiyi;
    
        pool.query("UPDATE `uchasnyky` SET `id_mistsya_prozhyvannya`=?, `pib`=?, `e_mail`=?, `telefon`=?, `stupin`=?, `zvannia`=?, `tema`=?, `prozhyvannia`=? WHERE (`id_uchasnyky`=?)", 
         [id_mistsya_prozhyvannya, pib, e_mail, 
            telefon, stupin, zvannia, tema, prozhyvannia, id_uchasnyky], function(err, data) {
            if(err) return console.log(err);
            res.redirect(s);
        });
    });



    app.post("/uchasnyky/:id_konferentsiyi/uchasnyky_delete/:id_uchasnyky/:id_konferentsiyi/:nazva_konferentsiyi", function(req, res){
    
        const id_uchasnyky = req.params.id_uchasnyky;
        const id_konferentsiyi = req.params.id_konferentsiyi;
        const nazva_konferentsiyi = req.params.nazva_konferentsiyi;
        const s = "/uchasnyky/"+id_konferentsiyi+"/"+nazva_konferentsiyi;
        pool.query("DELETE FROM uchasnyky WHERE id_uchasnyky=?", [id_uchasnyky], function(err, data) {
            if(err) return console.log(err);
            res.redirect(s);
        });
    });


    app.get("/certificate/:id_uchasnyky", function(req, res){
        const id_uchasnyky = req.params.id_uchasnyky;
        pool.query("SELECT \
        uchasnyky.pib, \
        konferentsiyi.nazva_konferentsiyi, \
        concat(spivrobitnyky.prizvyshche,' ',Left(spivrobitnyky.imya,1),'. ', \
        Left(spivrobitnyky.pobatkovi,1),'.') as prizvyshche, \
        DATE_FORMAT(konferentsiyi.data_pochatku,'%d.%m.%Y') AS data_pochatku, \
        DATE_FORMAT(konferentsiyi.data_zakinchennya, '%d.%m.%Y') AS data_zakinchennya \
        FROM \
        uchasnyky \
        Inner Join konferentsiyi ON uchasnyky.id_konferentsiyi = konferentsiyi.id_konferentsiyi \
        Inner Join spivrobitnyky ON konferentsiyi.id_spivrobitnyky = spivrobitnyky.id_spivrobitnyky \
        WHERE uchasnyky.id_uchasnyky=?", [id_uchasnyky], function(err, data) {
            if(err) return console.log(err);
            res.render("certificate.hbs", {
                uchasnyky: data[0],
                zagolovok: zagolovok,
                boostrap_v: true
            });
        });
    });









}