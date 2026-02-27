# 🚀 Повний гайд по OP_NET контракту

## 📋 Що я зробив

На основі [офіційної документації OP_NET](https://github.com/btc-vision/example-contracts) я створив правильний контракт для активації Bitcoin.

## 📁 Файли

### 1. **Новий контракт**: `contracts/BitcoinActivation.ts`

Це правильний OP_NET контракт написаний на **AssemblyScript** (не Solidity!).

**Основні методи:**
- `activate()` - активація Bitcoin
- `getActivationCount(address)` - кількість активацій користувача
- `getTotalActivations()` - загальна кількість активацій
- `getTotalUsers()` - кількість унікальних користувачів

## 🔧 Як задеплоїти контракт

### Крок 1: Встановіть залежності

```bash
npm install @btc-vision/btc-runtime
npm install as-bignum
```

### Крок 2: Створіть конфігурацію

Створіть файл `asconfig.json`:

```json
{
  "targets": {
    "release": {
      "outFile": "build/BitcoinActivation.wasm",
      "textFile": "build/BitcoinActivation.wat",
      "sourceMap": true,
      "debug": false,
      "optimizeLevel": 3,
      "shrinkLevel": 0,
      "converge": false,
      "noAssert": false
    }
  },
  "options": {
    "bindings": "esm"
  }
}
```

### Крок 3: Додайте скрипт в package.json

```json
{
  "scripts": {
    "build:contract": "asc contracts/BitcoinActivation.ts --target release"
  }
}
```

### Крок 4: Збудуйте контракт

```bash
npm run build:contract
```

Це створить файл `build/BitcoinActivation.wasm`

### Крок 5: Задеплойте через OP_NET Wallet

1. Відкрийте OP_NET Wallet
2. Перейдіть на вкладку "Deploy"
3. Перетягніть файл `build/BitcoinActivation.wasm`
4. Підтвердіть транзакцію
5. **Скопіюйте адресу контракту!**

## 🔗 Інтеграція з фронтендом

### Оновіть contract.js

```javascript
export class ContractManager {
    constructor() {
        this.contractAddress = 'ВАШ_КОНТРАКТ_АДРЕС'; // Адреса після деплою
        this.network = 'testnet';
    }

    async activate(address, walletProvider) {
        try {
            console.log('🔥 Виклик методу activate() контракту...');

            // Викликаємо метод контракту через OP_NET Wallet
            const result = await walletProvider.call({
                to: this.contractAddress,
                method: 'activate()',
                params: []
            });

            console.log('✅ Метод викликано!', result);

            return {
                success: true,
                txid: result.txid,
                data: result
            };

        } catch (error) {
            console.error('❌ Помилка виклику контракту:', error);
            throw error;
        }
    }

    async getUserStats(address) {
        try {
            const count = await window.opnet.call({
                to: this.contractAddress,
                method: 'getActivationCount(address)',
                params: [address]
            });

            return {
                activations: parseInt(count),
                status: this.getStatusBadge(parseInt(count))
            };
        } catch (error) {
            console.error('Failed to get user stats:', error);
            return { activations: 0, status: 'Bitcoin Activator' };
        }
    }

    async getGlobalStats() {
        try {
            const [totalActivations, totalUsers] = await Promise.all([
                window.opnet.call({
                    to: this.contractAddress,
                    method: 'getTotalActivations()',
                    params: []
                }),
                window.opnet.call({
                    to: this.contractAddress,
                    method: 'getTotalUsers()',
                    params: []
                })
            ]);

            return {
                totalActivations: parseInt(totalActivations),
                totalUsers: parseInt(totalUsers)
            };
        } catch (error) {
            console.error('Failed to get global stats:', error);
            return { totalActivations: 0, totalUsers: 0 };
        }
    }
}
```

## 📊 Як це працює

### 1. Деплой контракту
```
Ви → OP_NET Wallet → Bitcoin Blockchain
     (завантажуєте .wasm)
```

### 2. Активація
```
Натискання кнопки → 
  Виклик activate() → 
    OP_NET Wallet показує транзакцію → 
      Підтвердження → 
        Транзакція в Bitcoin → 
          Контракт виконується → 
            Лічильник +1
```

### 3. Отримання даних
```
Запит getActivationCount() → 
  Читання з контракту → 
    Повернення значення → 
      Оновлення UI
```

## 🎯 Переваги OP_NET контракту

✅ **Реальні транзакції** в Bitcoin блокчейні
✅ **Перевірка на OPScan** - всі дані публічні
✅ **Децентралізація** - дані зберігаються on-chain
✅ **Незмінність** - неможливо підробити активації
✅ **Прозорість** - кожен може перевірити

## 🔍 Перевірка роботи

### Після деплою:

1. **Перевірте контракт на OPScan:**
```
https://opscan.org/address/ВАШ_КОНТРАКТ_АДРЕС?network=op_testnet
```

2. **Викличте метод через консоль:**
```javascript
window.opnet.call({
    to: 'ВАШ_КОНТРАКТ_АДРЕС',
    method: 'getTotalActivations()',
    params: []
}).then(result => console.log('Total activations:', result));
```

3. **Активуйте Bitcoin:**
```javascript
window.opnet.call({
    to: 'ВАШ_КОНТРАКТ_АДРЕС',
    method: 'activate()',
    params: []
}).then(result => console.log('Activated!', result));
```

## 📚 Додаткові ресурси

- [OP_NET Runtime Documentation](https://github.com/btc-vision/btc-runtime)
- [Example Contracts](https://github.com/btc-vision/example-contracts)
- [OP_20 Template](https://github.com/btc-vision/OP_20)
- [AssemblyScript Docs](https://www.assemblyscript.org/)

## 🚨 Важливо

1. **Контракт написаний на AssemblyScript**, не на Solidity
2. **Використовує OP_NET Runtime**, не Ethereum
3. **Деплоїться як .wasm файл**, не bytecode
4. **Працює на Bitcoin Layer 1**, не на окремому блокчейні

## 🎉 Наступні кроки

1. ✅ Встановіть залежності
2. ✅ Збудуйте контракт (`npm run build:contract`)
3. ✅ Задеплойте через OP_NET Wallet
4. ✅ Оновіть адресу в `contract.js`
5. ✅ Тестуйте активації!

---

**Тепер ваш додаток буде працювати з реальним Bitcoin блокчейном! 🔥**
