const mysql = require("mysql2");
const express = require("express");
const bodyParser = require("body-parser");
const hbs = require("hbs");
const expressHbs = require("express-handlebars");
const path = require('path') //робота з шляхами
const app = express();
const urlencodedParser = bodyParser.urlencoded({extended: false}); //для обробки POST форм

zagolovok=global.zagolovok
pool=global.pool

module.exports = function(app) {


    app.get("/konferentsiyi", function(req, res){
        res.render("konferentsiyi.hbs", {
        zagolovok: zagolovok,
        konferentsiyi_visible: false
        });
     });

     app.post("/konferentsiyi", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
        const data_pochatku = req.body.data_pochatku;
        const data_zakinchennya = req.body.data_zakinchennya;
        pool.query("SELECT \
        konferentsiyi.id_konferentsiyi, \
        konferentsiyi.nazva_konferentsiyi, \
        concat(spivrobitnyky.prizvyshche,' ',Left(spivrobitnyky.imya,1),'. ', Left(spivrobitnyky.pobatkovi,1),'.') as prizvyshche, \
        DATE_FORMAT(konferentsiyi.data_pochatku,'%d.%m.%Y') AS data_pochatku, \
        DATE_FORMAT(konferentsiyi.data_zakinchennya, '%d.%m.%Y') AS data_zakinchennya, \
        (konferentsiyi.data_zakinchennya-konferentsiyi.data_pochatku) AS truvalist, \
        konferentsiyi.id_spivrobitnyky \
        FROM \
        konferentsiyi \
        Inner Join spivrobitnyky ON konferentsiyi.id_spivrobitnyky = spivrobitnyky.id_spivrobitnyky \
        WHERE \
        konferentsiyi.data_pochatku >=  ? AND \
        konferentsiyi.data_zakinchennya <= ?", [data_pochatku, data_zakinchennya], function(err, data) {
            if(err) return console.log(err);
            res.render("konferentsiyi.hbs", {
                konferentsiyi: data,
                zagolovok: zagolovok,
                konferentsiyi_visible: true,
                data_pochatku: data_pochatku,
                data_zakinchennya: data_zakinchennya
            });
        });
    });

    app.get("/konferentsiyi_create", function(req, res){
        pool.query("SELECT id_spivrobitnyky, concat(spivrobitnyky.prizvyshche,' ', \
        Left(spivrobitnyky.imya,1),'. ', Left(spivrobitnyky.pobatkovi,1),'.') as prizvyshche \
        FROM spivrobitnyky ORDER BY prizvyshche", function(err, data) {
            if(err) return console.log(err);
            res.render("konferentsiyi _create.hbs", {
                spivrobitnyky: data,
                zagolovok: zagolovok
            });
        });
    });


    app.post("/konferentsiyi_create", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
        const id_spivrobitnyky = req.body.id_spivrobitnyky;
        const nazva_konferentsiyi = req.body.nazva_konferentsiyi;
        const data_pochatku = req.body.data_pochatku;
        const data_zakinchennya = req.body.data_zakinchennya;
        pool.query("INSERT INTO konferentsiyi (id_spivrobitnyky, nazva_konferentsiyi, data_pochatku, data_zakinchennya) VALUES (?,?,?,?)", 
        [id_spivrobitnyky, nazva_konferentsiyi, data_pochatku, data_zakinchennya], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/konferentsiyi");
        });
    });


    app.get("/konferentsiyi_edit/:id_konferentsiyi", function(req, res){
        const id_konferentsiyi = req.params.id_konferentsiyi;
        pool.query("SELECT \
        id_konferentsiyi, \
        id_spivrobitnyky, \
        nazva_konferentsiyi, \
        DATE_FORMAT(konferentsiyi.data_pochatku,'%Y-%m-%d') AS data_pochatku, \
        DATE_FORMAT(konferentsiyi.data_zakinchennya, '%Y-%m-%d') AS data_zakinchennya \
        FROM \
        konferentsiyi \
        WHERE \
        id_konferentsiyi= ?", [id_konferentsiyi], function(err, data) {
            if(err) return console.log(err);

            pool.query("SELECT \
            id_spivrobitnyky, \
            concat(spivrobitnyky.prizvyshche,' ',Left(spivrobitnyky.imya,1),'. ', Left(spivrobitnyky.pobatkovi,1),'.') as prizvyshche \
            FROM \
            spivrobitnyky ORDER BY prizvyshche", function(err, data2) {
            if(err) return console.log(err);

            res.render("konferentsiyi_edit.hbs", {
                konferentsiyi: data[0],
                spivrobitnyky: data2,
                zagolovok: zagolovok
            });
        });
    
        });
    });

}