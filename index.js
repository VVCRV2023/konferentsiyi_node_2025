const mysql = require("mysql2");
const express = require("express");
const bodyParser = require("body-parser");
const hbs = require("hbs");
const expressHbs = require("express-handlebars");
const path = require('path') //робота з шляхами
const app = express();
const urlencodedParser = bodyParser.urlencoded({extended: false}); //для обробки POST форм

app.use(express.static('img'))

const zagolovok = "Облік конференцій 2025"

//авторизація
function createStore() {
var pool = mysql.createPool({
    connectionLimit: 5,
    host: "localhost",
    user: "root",
    database: "konferentsiyi_х",
    password: ""
});
global.pool =pool
}

var cookieParser = require("cookie-parser");
var session = require("express-session");

app.use(bodyParser.json()) //для передачі даних з форми реєстрації

var store = createStore()

app.use(cookieParser())
app.use(session({ //створення сесії
    store: store,
    resave: false,
    saveUninitialized: true,
    secret: 'supersecret' //рядок підпису в cookie  ідентифікатор сесії
}))


app.post("/login", function(req, res){

    var foundUser
    var e_mail=req.body.username
    var parol=req.body.password
    pool.query("SELECT\n" + //запит на відбір користувача по даних форми реєстрації
        "uchasnyky.e_mail,\n" +
        "uchasnyky.parol,\n" +
        "uchasnyky.prava\n" +
        "FROM\n" +
        "uchasnyky\n" +
        "WHERE\n" +
        "uchasnyky.e_mail =  ? AND\n" +
        "uchasnyky.parol =  ?", [e_mail, parol] ,function(err, data) {
        if(err) return console.log(err);
        if (data.length>0) { //якщо користувач існує
            foundUser = data[0].e_mail
            global.prava =data[0].prava
        }
        console.log(global.prava);

    if (foundUser !== undefined) {
        req.session.username = foundUser
        console.log(req.session.username);
        res.send(req.session.username) //відправляємо ім'я користувача
        //return  res.redirect("/kafedry") //після успішної авторизації переходимо на кафедри
    } else {
        console.log('Error 2');
    }
    }); //завершення pool.query
});


app.get("/logout", function(req, res){
    req.session.username =''
    res.redirect("/");
});

//фін авторизація

global.zagolovok =zagolovok


app.engine("hbs", expressHbs( //налаштування блочної структури
    {
        layoutsDir: "views", //каталог для головного файлу index.hbs
        defaultLayout: "index",
        extname: "hbs",
        partialsDir: "views" //каталог для викоремлених блоків, можна підкаталог, наприкдлад: layoutsDir: "views/layouts"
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

const kafedry = require('./kafedry')
kafedry(app)

const spivrobitnyky = require('./spivrobitnyky')
spivrobitnyky(app)

const konferentsiyi = require('./konferentsiyi')
konferentsiyi(app)

const uchasnyky = require('./uchasnyky')
uchasnyky(app)

app.get("/konf_top", function(req, res){
    pool.query("SELECT \
    konferentsiyi.nazva_konferentsiyi, \
    DATE_FORMAT(konferentsiyi.data_pochatku,'%d.%m.%Y') AS data_pochatku, \
    DATE_FORMAT(konferentsiyi.data_zakinchennya, '%d.%m.%Y') AS data_zakinchennya, \
    Count(uchasnyky.id_uchasnyky) AS kilkist \
    FROM \
    konferentsiyi \
    Left Join uchasnyky ON uchasnyky.id_konferentsiyi = konferentsiyi.id_konferentsiyi \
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