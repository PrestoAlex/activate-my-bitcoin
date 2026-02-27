# 🎯 Покроковий деплой контракту OP_NET

## 📋 Що потрібно перед початком:

✅ OP_NET Wallet встановлено і налаштовано
✅ Є тестові BTC на балансі (з faucet)
✅ Visual Studio Code/Windsurf відкрито
✅ Термінал PowerShell готовий

---

## Крок 1: Встановлення залежностей

### У терміналі виконайте:

```powershell
npm install
```

**Що станеться:**
- Встановляться всі пакети з package.json
- Включно з assemblyscript, @btc-vision/btc-runtime, as-bignum
- Займе ~1-2 хвилини

**Очікуваний результат:**
```
added 150 packages in 45s
```

---

## Крок 2: Перевірка файлів

### Переконайтесь що існують:

✅ `contracts/BitcoinActivation.ts` - контракт
✅ `asconfig.json` - конфігурація компілятора
✅ `package.json` - має скрипт build:contract

**Перевірити можна командою:**
```powershell
dir contracts
dir asconfig.json
```

---

## Крок 3: Збірка контракту

### У терміналі виконайте:

```powershell
npm run build:contract
```

**Що станеться:**
- AssemblyScript компілятор (asc) запуститься
- Контракт скомпілюється в WebAssembly
- Створиться папка `build`
- З'явиться файл `build/BitcoinActivation.wasm`

**Очікуваний результат:**
```
> activate-my-bitcoin@1.0.0 build:contract
> asc contracts/BitcoinActivation.ts --target release --outFile build/BitcoinActivation.wasm --optimize

✔ Compiled successfully
```

**Перевірка:**
```powershell
dir build
```

Має показати файл `BitcoinActivation.wasm`

---

## Крок 4: Деплой через OP_NET Wallet

### 4.1 Відкрийте OP_NET Wallet

- Клікніть на іконку розширення в Chrome
- Переконайтесь що підключені до **testnet**

### 4.2 Перейдіть на вкладку Deploy

- У гаманці знайдіть кнопку/вкладку "Deploy" або "Contract"
- Клікніть на неї

### 4.3 Завантажте WASM файл

- Натисніть "Choose file" або перетягніть файл
- Виберіть: `C:\Users\saha7\CascadeProjects\windsurf-project\build\BitcoinActivation.wasm`

### 4.4 Підтвердіть деплой

- Перевірте деталі транзакції
- Натисніть "Deploy" або "Confirm"
- Підтвердіть транзакцію в гаманці

### 4.5 Дочекайтесь підтвердження

- Транзакція відправиться в Bitcoin мережу
- Зачекайте ~10-30 секунд
- Отримаєте адресу контракту

### 4.6 ВАЖЛИВО: Скопіюйте адресу!

**Адреса буде виглядати так:**
```
opt1sqzt8d9mnkx0ufcda0x2y7jhawzezczvv4gq7ryxa
```

**Збережіть її!** Вона потрібна для наступного кроку.

---

## Крок 5: Оновлення фронтенду

### 5.1 Відкрийте файл `src/contract.js`

### 5.2 Знайдіть рядок 3:

```javascript
this.contractAddress = 'opt1sqzt8d9mnkx0ufcda0x2y7jhawzezczvv4gq7ryxa';
```

### 5.3 Замініть на ВАШУ адресу:

```javascript
this.contractAddress = 'ВАШ_КОНТРАКТ_АДРЕС_СЮДИ';
```

### 5.4 Збережіть файл (Ctrl+S)

---

## Крок 6: Перезапуск додатку

### У терміналі:

```powershell
# Зупиніть сервер (якщо запущений): Ctrl+C

# Запустіть знову:
npm run dev
```

---

## Крок 7: Тестування

### 7.1 Відкрийте http://localhost:3000

### 7.2 Підключіть гаманець

- Натисніть "Connect OP_NET Wallet"
- Підтвердіть підключення

### 7.3 Активуйте Bitcoin

- Натисніть "ACTIVATE MY BITCOIN"
- **Має з'явитися вікно транзакції** (не просто підпис!)
- Підтвердіть транзакцію

### 7.4 Перевірте результат

✅ Має показати: "Bitcoin Activated! +1"
✅ Транзакція з'явиться в історії
✅ Буде TXID і посилання на OPScan

---

## Крок 8: Перевірка на OPScan

### Відкрийте:

```
https://opscan.org/address/ВАШ_КОНТРАКТ_АДРЕС?network=op_testnet
```

**Має показати:**
- Адресу контракту
- Транзакції деплою
- Транзакції активацій

---

## 🎉 Готово!

Тепер ваш додаток:
- ✅ Створює реальні Bitcoin транзакції
- ✅ Викликає смарт-контракт на Bitcoin Layer 1
- ✅ Зберігає дані on-chain
- ✅ Показує транзакції на OPScan

---

## 🚨 Якщо щось не працює:

### Помилка при npm install:
```powershell
npm cache clean --force
npm install
```

### Помилка при build:
```powershell
npm install assemblyscript --save-dev
npm run build:contract
```

### Контракт не деплоїться:
- Перевірте баланс BTC в гаманці
- Переконайтесь що на testnet
- Спробуйте ще раз

### Транзакції не відправляються:
- Перевірте адресу контракту в src/contract.js
- Перезапустіть додаток (npm run dev)
- Очистіть кеш браузера

---

## 📞 Потрібна допомога?

Напишіть на якому кроці виникла проблема і що показує помилка!
