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
    
    app.get("/create", function(req, res){
        if (req.session.username && global.prava=='admin') {
        res.render("create.hbs", {
            zagolovok: zagolovok
        });
    } else {
        res.redirect("/kafedry"); //якщо не адміністратор то переходимо на сторінку кафедри
    }
    });
    
    app.post("/create", urlencodedParser, function (req, res) {
        if(!req.body) return res.sendStatus(400);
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
    
    app.post("/delete/:id_kafedry", function(req, res){
    
        const id_kafedry = req.params.id_kafedry;
        pool.query("DELETE FROM kafedry WHERE id_kafedry=?", [id_kafedry], function(err, data) {
            if(err) return console.log(err);
            res.redirect("/kafedry");
        });
    });

}
    