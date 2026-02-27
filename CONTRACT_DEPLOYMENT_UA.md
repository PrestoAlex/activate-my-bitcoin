# 🚀 Деплой Смарт-Контракту на Bitcoin Layer 1

## 📋 Поточний стан

Зараз додаток працює в **режимі підпису повідомлень**, тому що контракт ще не задеплоєно.

При активації:
- ✅ Підписується повідомлення з даними активації
- ⚠️ Транзакція НЕ відправляється в мережу Bitcoin
- 💾 Дані зберігаються локально

## 🎯 Щоб створювати реальні Bitcoin транзакції:

### Крок 1: Задеплойте контракт

Відкрийте `src/contract.js` і змініть:

```javascript
this.contractAddress = 'bc1p...'; // TODO: Add your deployed contract address
```

На реальну адресу вашого задеплоєного контракту:

```javascript
this.contractAddress = 'bc1p_ваша_адреса_контракту_тут';
```

### Крок 2: Виберіть мережу

У тому ж файлі:

```javascript
this.network = 'testnet'; // or 'mainnet'
```

- `'testnet'` - для тестування (рекомендовано спочатку)
- `'mainnet'` - для продакшену

### Крок 3: Деплой контракту

#### Варіант A: Використати OP_NET CLI

```bash
# Встановіть OP_NET CLI
npm install -g @btc-vision/opnet-cli

# Деплой контракту
opnet deploy contracts/BitcoinActivation.sol --network testnet
```

#### Варіант B: Через OP_NET Wallet

1. Відкрийте https://opnet.org/deploy
2. Завантажте файл `contracts/BitcoinActivation.sol`
3. Підключіть OP_NET Wallet
4. Натисніть "Deploy"
5. Підтвердіть транзакцію
6. Скопіюйте адресу контракту

#### Варіант C: Вручну через код

```javascript
// У консолі браузера після підключення гаманця
const deployTx = await window.opnet.deployContract({
    bytecode: '0x...', // Скомпільований байткод
    abi: [...], // ABI контракту
    network: 'testnet'
});

console.log('Contract deployed at:', deployTx.contractAddress);
```

## 🔧 Після деплою

1. **Оновіть адресу контракту** в `src/contract.js`
2. **Перезавантажте додаток**
3. **Натисніть "ACTIVATE MY BITCOIN"**

Тепер замість підпису повідомлення:
- 💰 Відкриється вікно для відправки Bitcoin транзакції
- 📝 Буде показано суму (546 сатоші - мінімум для OP_NET)
- ✅ Після підтвердження транзакція відправиться в мережу
- 🔗 Ви зможете переглянути її на OPScan

## 📊 Як це працює

### Без контракту (зараз):
```
Натискання кнопки → Підпис повідомлення → Збереження локально
```

### З контрактом:
```
Натискання кнопки → 
  Створення Bitcoin транзакції (546 sat) → 
    Відправка на адресу контракту → 
      Виконання методу activate() → 
        Збереження в блокчейні Bitcoin
```

## 🌐 Перегляд транзакцій

Після деплою контракту всі транзакції будуть доступні на:

**Testnet:**
```
https://opscan.org/tx/[TXID]?network=op_testnet
```

**Mainnet:**
```
https://opscan.org/tx/[TXID]
```

## 💡 Важливо

### Вартість транзакцій:
- Кожна активація = 546 сатоші + комісія мережі
- Testnet: використовує тестові BTC (безкоштовно)
- Mainnet: використовує реальні BTC

### Отримати тестові BTC:
1. https://testnet-faucet.com/btc-testnet/
2. https://coinfaucet.eu/en/btc-testnet/
3. Вставте свою адресу з OP_NET Wallet

## 🔍 Перевірка роботи

### Тест 1: Підпис повідомлення (без контракту)
```javascript
// В консолі
window.opnet.signMessage("Test message")
    .then(sig => console.log("✅ Підпис:", sig))
    .catch(err => console.error("❌ Помилка:", err));
```

### Тест 2: Відправка транзакції (з контрактом)
```javascript
// В консолі
window.opnet.sendBitcoin("bc1p_адреса_контракту", 546)
    .then(txid => console.log("✅ TXID:", txid))
    .catch(err => console.error("❌ Помилка:", err));
```

## 📝 Структура контракту

Файл: `contracts/BitcoinActivation.sol`

Основні функції:
- `activate()` - активація Bitcoin (викликається при кліку)
- `getActivationCount(address)` - кількість активацій користувача
- `getTotalActivations()` - загальна кількість активацій
- `getLeaderboard(uint256)` - топ активаторів

## 🚨 Troubleshooting

### "Wallet provider not available"
- Перезавантажте сторінку
- Перевірте, чи підключено OP_NET Wallet

### "Insufficient funds"
- Поповніть баланс (testnet faucet або купіть BTC)
- Мінімум: 546 sat + комісія (~1000 sat)

### "Transaction failed"
- Перевірте адресу контракту
- Перевірте мережу (testnet/mainnet)
- Подивіться помилку в консолі

## 📚 Додаткові ресурси

- [OP_NET Documentation](https://dev.opnet.org)
- [Smart Contract Guide](https://github.com/btc-vision/opnet)
- [OPScan Explorer](https://opscan.org)
- [OP_NET Wallet](https://github.com/btc-vision/opwallet)

---

**Після деплою контракту ваш додаток буде повністю функціональним на Bitcoin Layer 1!** 🔥
