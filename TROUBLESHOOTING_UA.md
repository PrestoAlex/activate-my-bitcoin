# 🔧 Вирішення проблем з OP_NET Wallet

## Проблема: Кнопка "Connect Wallet" не працює

### Крок 1: Перевірте консоль браузера
1. Відкрийте додаток (http://localhost:3000)
2. Натисніть F12 або правою кнопкою → "Inspect"
3. Перейдіть на вкладку "Console"
4. Подивіться на повідомлення "=== OP_NET Wallet Debug ==="

### Крок 2: Що шукати в консолі

**Якщо бачите:**
```
window.Bitcoin: undefined
window.opnet: undefined
```
**Рішення:** OP_NET Wallet не виявлено
- Перевірте, чи встановлено розширення
- Перезавантажте браузер
- Перезавантажте сторінку (Ctrl+R або F5)

**Якщо бачите:**
```
window.Bitcoin: object
або
window.opnet: object
```
**Добре!** Гаманець виявлено, але можливо інша проблема.

### Крок 3: Перевірте розширення

1. Відкрийте `chrome://extensions/`
2. Знайдіть "OP_NET Wallet" або "Bitcoin Wallet"
3. Переконайтесь що:
   - ✅ Розширення **увімкнено**
   - ✅ Є доступ до всіх сайтів
   - ✅ Версія 1.8.1 або вище

### Крок 4: Спробуйте вручну

Відкрийте консоль браузера (F12) та введіть:

```javascript
// Перевірка 1
console.log(window.Bitcoin);
console.log(window.opnet);

// Перевірка 2 - спроба підключення
if (window.Bitcoin) {
    window.Bitcoin.connect().then(addr => console.log('Адреса:', addr));
}
```

### Крок 5: Альтернативні методи

Якщо стандартний метод не працює, спробуйте:

1. **Перезавантажте розширення:**
   - `chrome://extensions/`
   - Вимкніть OP_NET Wallet
   - Увімкніть знову
   - Перезавантажте сторінку

2. **Очистіть кеш:**
   - Ctrl+Shift+Delete
   - Виберіть "Cached images and files"
   - Очистіть
   - Перезавантажте сторінку

3. **Спробуйте інший браузер:**
   - Chrome
   - Brave
   - Edge

### Крок 6: Перевірте мережу

OP_NET Wallet повинен бути підключений до правильної мережі:
- Testnet (для тестування)
- Mainnet (для продакшену)

### Типові помилки та рішення

#### "OP_NET Wallet не виявлено"
- Встановіть розширення з https://github.com/btc-vision/opwallet
- Перезавантажте браузер
- Перезавантажте сторінку

#### "Не вдалося отримати адресу"
- Розблокуйте гаманець
- Створіть або імпортуйте акаунт
- Перевірте, чи є активний акаунт

#### Кнопка натискається, але нічого не відбувається
- Відкрийте консоль (F12) та подивіться на помилки
- Перевірте, чи з'являється спливаюче вікно гаманця
- Можливо, вікно заблоковано - дозвольте спливаючі вікна

### Діагностичні команди

Вставте в консоль браузера:

```javascript
// Повна діагностика
console.log('=== Діагностика ===');
console.log('Bitcoin:', typeof window.Bitcoin, window.Bitcoin);
console.log('opnet:', typeof window.opnet, window.opnet);
console.log('ethereum:', typeof window.ethereum, window.ethereum);

// Спроба підключення
if (window.Bitcoin) {
    window.Bitcoin.connect()
        .then(addr => console.log('✅ Підключено:', addr))
        .catch(err => console.error('❌ Помилка:', err));
} else if (window.opnet) {
    window.opnet.connect()
        .then(addr => console.log('✅ Підключено:', addr))
        .catch(err => console.error('❌ Помилка:', err));
} else {
    console.error('❌ Гаманець не знайдено');
}
```

### Контакти для допомоги

- GitHub: https://github.com/btc-vision/opwallet/issues
- Документація: https://github.com/btc-vision/opwallet

### Якщо нічого не допомагає

1. Зробіть скріншот консолі з помилками
2. Перевірте версію розширення
3. Спробуйте на іншому комп'ютері
4. Створіть issue на GitHub з деталями

---

**Після вирішення проблеми перезавантажте сторінку та спробуйте підключитися знову!**
