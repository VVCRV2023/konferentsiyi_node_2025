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

    app.get("/spivrobitnyky", function(req, res){
        pool.query("SELECT nazva_kafedry FROM kafedry "+
        "ORDER BY nazva_kafedry", function(err, data) {
            if(err) return console.log(err);
            res.render("spivrobitnyky.hbs", {
                spivrobitnyky: data,
                zagolovok: zagolovok,
                spivrobitnyky_visible: false
            });
        });
    });


    app.post("/spivrobitnyky", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
        const nazva_kafedry = req.body.nazva_kafedry;
        pool.query("SELECT \
        spivrobitnyky.id_spivrobitnyky, \
        spivrobitnyky.id_kafedry, \
        spivrobitnyky.prizvyshche, \
        spivrobitnyky.imya, \
        spivrobitnyky.pobatkovi, \
        kafedry.nazva_kafedry \
        FROM \
        spivrobitnyky \
        Inner Join kafedry ON spivrobitnyky.id_kafedry = kafedry.id_kafedry \
        WHERE \
        kafedry.nazva_kafedry = ?", [nazva_kafedry], function(err, data) {
            if(err) return console.log(err);
            res.render("spivrobitnyky.hbs", {
                spivrobitnyky: data,
                zagolovok: zagolovok,
                spivrobitnyky_visible: true,
                nazva_kafedry: nazva_kafedry
            });
        });
    });


       app.get("/spivrobitnyky_create", function(req, res){
        pool.query("SELECT\n" +
            "kafedry.id_kafedry,\n" +
            "kafedry.nazva_kafedry\n"+ 
            "FROM\n" +
            "kafedry\n", function(err, data) {
            if(err) return console.log(err);
            res.render("spivrobitnyky_create.hbs", {
                kafedry: data,
                zagolovok: zagolovok
            });
        });
    });

    app.post("/spivrobitnyky_create", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
        const id_kafedry = req.body.id_kafedry;
        const prizvyshche = req.body.prizvyshche;
        const imya = req.body.imya;
        const pobatkovi = req.body.pobatkovi;
        pool.query("INSERT INTO spivrobitnyky (id_kafedry, prizvyshche, imya, pobatkovi) VALUES (?,?,?,?)", 
        [id_kafedry, prizvyshche, imya, pobatkovi], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/spivrobitnyky");
        });
    });

    app.get("/spivrobitnyky_edit/:id_spivrobitnyky", function(req, res){
        const id_spivrobitnyky = req.params.id_spivrobitnyky;
        pool.query("SELECT \
        id_spivrobitnyky, \
        id_kafedry, \
        prizvyshche, \
        imya, \
        pobatkovi \
        FROM \
        spivrobitnyky \
        WHERE \
        id_spivrobitnyky= ?", [id_spivrobitnyky], function(err, data) {
            if(err) return console.log(err);

            pool.query("SELECT \
            kafedry.id_kafedry, \
            kafedry.nazva_kafedry \
            FROM \
            kafedry", function(err, data2) {
            if(err) return console.log(err);

            res.render("spivrobitnyky_edit.hbs", {
                spivrobitnyky: data[0],
                kafedry: data2,
                zagolovok: zagolovok
            });
        });
    
        });
    });



    app.post("/spivrobitnyky_edit", urlencodedParser, function (req, res) {
    
        if(!req.body) return res.sendStatus(400);
        const id_kafedry = req.body.id_kafedry;
        const prizvyshche = req.body.prizvyshche;
        const imya = req.body.imya;
        const pobatkovi = req.body.pobatkovi;
        const id_spivrobitnyky = req.body.id_spivrobitnyky;
    
        pool.query("UPDATE `spivrobitnyky` SET `id_kafedry`=?, `prizvyshche`=?, `imya`=?, \
         `pobatkovi`=? WHERE (`id_spivrobitnyky`=?)", 
        [id_kafedry, prizvyshche, imya, pobatkovi, id_spivrobitnyky], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/spivrobitnyky");
        });
    });

    app.post("/spivrobitnyky_delete/:id_spivrobitnyky", function(req, res){
    
        const id_spivrobitnyky = req.params.id_spivrobitnyky;
        pool.query("DELETE FROM spivrobitnyky WHERE id_spivrobitnyky=?", [id_spivrobitnyky], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/spivrobitnyky");
        });
    });





}