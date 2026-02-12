const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const port = 3000;

app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Хранилище данных (в памяти)
let user = {
    balance: 10000.00,
    history: []
};

// Главная страница — банк
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'vulnerable-bank.html'));
});

// Страница хакера
app.get('/hacker-attack.html', (req, res) => {
    res.sendFile(path.join(__dirname, 'hacker-attack.html'));
});

// API: получить баланс и историю (без проверки авторизации)
app.get('/api/data', (req, res) => {
    res.json({
        balance: user.balance.toFixed(2),
        history: user.history
    });
});

// Перевод денег — УЯЗВИМЫЙ ЭНДПОИНТ (без CSRF-токена, без проверки сессии)
app.post('/transfer', (req, res) => {
    const { amount, to_account } = req.body;
    const transferAmount = parseFloat(amount);

    if (isNaN(transferAmount) || transferAmount <= 0) {
        return res.status(400).send('Некорректная сумма');
    }

    if (transferAmount > user.balance) {
        return res.status(400).send('Недостаточно средств');
    }

    // Выполняем перевод
    user.balance -= transferAmount;
    user.history.unshift({
        date: new Date().toISOString(),
        amount: transferAmount,
        toAccount: to_account
    });

    console.log(`[CSRF] Перевод ${transferAmount} руб. на счет ${to_account}`);
    res.redirect('/');
});

app.listen(port, () => {
    console.log(`🚀 Сервер запущен: http://localhost:${port}`);
    console.log(`🏦 Банк: http://localhost:${port}/`);
    console.log(`💀 Хакер: http://localhost:${port}/hacker-attack.html`);
});