// Імпорт модулів через import замість require
import mysql from 'mysql2';  // для роботи з MySQL
import bcrypt from 'bcrypt';  // для хешування паролів



const connection = mysql.createConnection({
    host: 'localhost',     // або інший хост
    user: 'root',          // ваше ім'я користувача MySQL
    password: "",  // ваш пароль MySQL
    database: 'konf_node' // ваша база даних
  });


  function addUser(email, password) { //функція для хешування пароля та додавання користувача в базу даних
    // Хешування пароля з використанням bcrypt
    bcrypt.hash(password, 10, (err, hash) => {
      if (err) {
        console.error('Помилка хешування пароля:', err);
        return;
      }
  
      // SQL-запит для додавання логіну та хешованого пароля
      const query = 'INSERT INTO uchasnyky (e_mail, parol) VALUES (?, ?)';
  
      connection.execute(query, [email, hash], (err, results) => {
        if (err) {
          console.error('Помилка додавання користувача до бази даних:', err);
        } else {
          console.log('Користувача успішно додано:', results);
        }
      });
    });
  }

  // Отримання аргументів з командного рядка
const email = process.argv[2];
const password = process.argv[3];



// Виклик функції, якщо передано аргументи
if (email && password) {
    addUser(email, password);
  } else {
    console.log('Будь ласка, введіть логін та пароль. Приклад:');
    console.log('node addUser.js user@example.com password123');
  }

