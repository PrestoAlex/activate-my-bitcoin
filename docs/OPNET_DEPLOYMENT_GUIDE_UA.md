# Інструкція з Деплою Смарт-Контрактів OP_NET

> **Перевірена на практиці інструкція** на основі реального досвіду деплою.  
> Покриває всі підводні камені, правильну конфігурацію та покроковий процес.

---

## Зміст

1. [Критичні Правила](#критичні-правила)
2. [Структура Проекту](#структура-проекту)
3. [Крок 1: package.json](#крок-1-packagejson)
4. [Крок 2: asconfig.json](#крок-2-asconfigjson)
5. [Крок 3: Код Контракту](#крок-3-код-контракту)
6. [Крок 4: Entry Point (index.ts)](#крок-4-entry-point-indexts)
7. [Крок 5: Скрипт Деплою (deploy.ts)](#крок-5-скрипт-деплою-deployts)
8. [Крок 6: Змінні Середовища (.env)](#крок-6-змінні-середовища-env)
9. [Крок 7: Білд та Деплой](#крок-7-білд-та-деплой)
10. [Крок 8: Верифікація](#крок-8-верифікація)
11. [Крок 9: Інтеграція з Фронтендом](#крок-9-інтеграція-з-фронтендом)
12. [Типові Помилки та Рішення](#типові-помилки-та-рішення)
13. [Чекліст Перед Деплоєм](#чекліст-перед-деплоєм)

---

## Критичні Правила

> Ці правила **обов'язкові**. Порушення будь-якого з них = провал деплою.

| Правило | Чому |
|---------|------|
| Конструктор ТІЛЬКИ оголошує pointer'и (`new StoredU256(...)`, `new AddressMemoryMap(...)`) | Конструктор має **фіксований ліміт 20M газу**, який НЕ МОЖНА збільшити |
| ВСЯ логіка ініціалізації — в `onDeployment()` | `onDeployment()` працює під лімітом газу транзакції (до 150B газу) |
| Білд ОБОВ'ЯЗКОВО використовує `--config asconfig.json` | Без цього `opnet-transform` не застосовується і WASM спалює весь газ |
| `runtime: "stub"` в asconfig | `"incremental"` рантайм використовує занадто багато газу для конструктора |
| Ніякого `extends` в asconfig.json | OP_NET контракти не повинні наслідувати інші конфіги |
| `transform` має бути `"@btc-vision/opnet-transform"` | Це спеціальний трансформ AssemblyScript для OP_NET |
| Тільки **обмежені цикли** (напр., `for i < 10`) | Необмежені цикли вдарять у ліміт газу |
| Ніяких `while` — тільки `for` з `break` | Компілятор/рантайм може не оптимізувати `while` правильно |

---

## Структура Проекту

```
contracts/
├── src/
│   └── activation/
│       ├── BitcoinActivationContract.ts   # Клас контракту
│       └── index.ts                       # Entry point (Blockchain.contract)
├── build/
│   ├── BitcoinActivation.wasm             # Скомпільований вихід
│   └── BitcoinActivation.wat              # Текстовий формат (для дебагу)
├── asconfig.json                          # Конфіг AssemblyScript (КРИТИЧНИЙ)
├── package.json                           # Залежності
├── deploy.ts                              # Скрипт деплою (серверний)
├── .env                                   # Секрети (MNEMONIC, тощо)
└── .env.example                           # Шаблон для .env
```

---

## Крок 1: package.json

```json
{
  "name": "@your-project/contracts",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "build": "asc src/activation/index.ts --target release --config asconfig.json",
    "deploy:ts": "tsx deploy.ts",
    "deploy:oneclick": "npm run build && npm run deploy:ts"
  },
  "dependencies": {
    "@assemblyscript/loader": "^0.28.9",
    "@btc-vision/as-bignum": "^0.1.2",
    "@btc-vision/assemblyscript": "^0.29.2",
    "@btc-vision/bitcoin": "^7.0.0-rc.6",
    "@btc-vision/btc-runtime": "^1.11.0-rc.10",
    "@btc-vision/opnet-transform": "^1.2.0",
    "@btc-vision/transaction": "^1.8.0-rc.10",
    "dotenv": "^17.3.1",
    "opnet": "^1.8.1-rc.17"
  },
  "devDependencies": {
    "tsx": "^4.21.0"
  }
}
```

> **Важливо**: Використовуй версії `rc`, а НЕ тег `@rc`. Тобто `"^7.0.0-rc.6"`, а не `"^7.0.0@rc"`.

---

## Крок 2: asconfig.json

```json
{
  "targets": {
    "release": {
      "outFile": "build/BitcoinActivation.wasm",
      "textFile": "build/BitcoinActivation.wat"
    }
  },
  "options": {
    "sourceMap": false,
    "optimizeLevel": 3,
    "shrinkLevel": 1,
    "converge": true,
    "noAssert": false,
    "enable": [
      "sign-extension",
      "mutable-globals",
      "nontrapping-f2i",
      "bulk-memory",
      "simd",
      "reference-types",
      "multi-value"
    ],
    "runtime": "stub",
    "memoryBase": 0,
    "initialMemory": 1,
    "exportStart": "start",
    "transform": "@btc-vision/opnet-transform",
    "use": ["abort=src/activation/index/abort"]
  }
}
```

### Ключові моменти:
- **Без `extends`** — не наслідувати жоден базовий конфіг
- **`runtime: "stub"`** — `"incremental"` вб'є ліміт газу конструктора в 20M
- **`transform`** — має бути `@btc-vision/opnet-transform`
- **`use`** — має бути в `options`, А НЕ всередині `targets.release`
- **`enable` масив** — всі 7 WASM features є обов'язковими

---

## Крок 3: Код Контракту

### Мінімальний шаблон контракту:

```typescript
import { u256 } from '@btc-vision/as-bignum/assembly';
import {
    Blockchain,
    BytesWriter,
    Calldata,
    EMPTY_POINTER,
    OP_NET,
    StoredU256,
    U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

const TOTAL_ACTIVATIONS_POINTER: u16 = Blockchain.nextPointer;

export class BitcoinActivation extends OP_NET {
    private totalActivations: StoredU256;

    public constructor() {
        super();
        // ТІЛЬКИ оголошення pointer'ів тут. Нічого більше!
        this.totalActivations = new StoredU256(TOTAL_ACTIVATIONS_POINTER, EMPTY_POINTER);
    }

    public override onDeployment(_calldata: Calldata): void {
        super.onDeployment(_calldata);
        // Важка ініціалізація — ТІЛЬКИ ТУТ (працює під лімітом газу tx, а не 20M)
    }

    @method('activate')
    @returns({ name: 'success', type: ABIDataTypes.BOOL })
    public activate(_calldata: Calldata): BytesWriter {
        this.totalActivations.set(u256.add(this.totalActivations.value, u256.One));
        const bw = new BytesWriter(1);
        bw.writeBoolean(true);
        return bw;
    }

    @view()
    @method('getTotalActivations')
    @returns({ name: 'totalActivations', type: ABIDataTypes.UINT256 })
    public getTotalActivations(_calldata: Calldata): BytesWriter {
        const bw = new BytesWriter(U256_BYTE_LENGTH);
        bw.writeU256(this.totalActivations.value);
        return bw;
    }
}
```

### Правила конструктора:
```
✅ new StoredU256(pointer, EMPTY_POINTER)
✅ new StoredAddress(pointer)
✅ new AddressMemoryMap(pointer)
✅ new Array<StoredAddress>(N)

❌ Будь-які обчислення
❌ Будь-які читання/записи в storage
❌ Будь-які цикли з логікою
❌ Операції SafeMath
❌ Емісія подій
```

---

## Крок 4: Entry Point (index.ts)

```typescript
import { Blockchain } from '@btc-vision/btc-runtime/runtime';
import { revertOnError } from '@btc-vision/btc-runtime/runtime/abort/abort';
import { BitcoinActivation } from './BitcoinActivationContract';

Blockchain.contract = () => {
    return new BitcoinActivation();
};

export * from '@btc-vision/btc-runtime/runtime/exports';

export function abort(message: string, fileName: string, line: u32, column: u32): void {
    revertOnError(message, fileName, line, column);
}
```

---

## Крок 5: Скрипт Деплою (deploy.ts)

Ключові параметри:
```typescript
const gasSatFee = BigInt(process.env.GAS_SAT_FEE || '500000');  // 500k сатів на деплой
const feeRate = Number(process.env.FEE_RATE || 5);               // sat/vB
```

Скрипт деплою повинен:
1. Завантажити WASM байткод з build output
2. Отримати challenge від RPC
3. Отримати UTXO для гаманця деплоєра
4. Підписати деплой через `TransactionFactory.signDeployment()`
5. Відправити funding TX, потім deploy TX
6. Полінг підтвердження (до 5 хвилин)
7. Перевірити наявність байткоду за адресою контракту

Повний робочий скрипт — в `contracts/deploy.ts`.

---

## Крок 6: Змінні Середовища (.env)

```env
MNEMONIC="your twelve word mnemonic phrase goes here"
NETWORK=testnet
RPC_URL=https://testnet.opnet.org
WASM_PATH=./build/BitcoinActivation.wasm
FEE_RATE=5
GAS_SAT_FEE=500000
PRIORITY_FEE=0
```

> **НІКОЛИ не коміть .env в git!** Додай його в `.gitignore`.

---

## Крок 7: Білд та Деплой

```bash
# 1. Чиста установка (важливо після зміни залежностей)
rm -rf node_modules package-lock.json
npm install

# 2. Білд WASM
npm run build

# 3. Перевірити що білд вийшов
ls -la build/BitcoinActivation.wasm

# 4. Деплой
npm run deploy:ts

# Або все одним кроком:
npm run deploy:oneclick
```

### Очікуваний успішний вивід:
```
🚀 Server-side deploy (Option 2)
📍 Network: testnet
🌐 RPC: https://testnet.opnet.org
👛 Deployer: tb1p...
💰 Balance: 123456 sats
💸 feeRate: 5 sat/vB
⛽ gasSatFee: 500000 sats
✅ Contract address: opt1s...
📤 Funding TX: abc123...
🎉 Deploy TX: def456...
✅ TX confirmed at block 12345
✅ Bytecode verified! Contract is LIVE.
```

---

## Крок 8: Верифікація

Після деплою перевір вручну:
1. Відкрий explorer: `https://opscan.org/transactions/{txid}?network=op_testnet`
2. Скрипт деплою автоматично полінгує підтвердження
3. Перевірка `getCode()` підтверджує що байткод є on-chain

---

## Крок 9: Інтеграція з Фронтендом

Після успішного деплою, онови фронтенд:

```javascript
// Онови адресу контракту в src/contract.js
const CONTRACT_ADDRESS = 'opt1s...';  // Нова адреса з виводу деплою

// ABI має точно відповідати методам контракту
const ACTIVATION_ABI = [
    {
        name: 'activate',
        inputs: [],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    // ... додай всі public методи контракту
    ...OP_NET_ABI,
];
```

### Параметри транзакції на фронтенді:
```javascript
const receipt = await simulation.sendTransaction({
    refundTo: address,       // Адреса гаманця користувача
    feeRate: 1,              // sat/vB (1 — мінімум)
    maximumAllowedSatToSpend: 30000n,  // Макс сатів для витрати
    network: networks.opnetTestnet,
});

// НЕ передавай signer або mldsaSigner — OP_WALLET сам підписує
```

---

## Типові Помилки та Рішення

| Помилка | Причина | Рішення |
|---------|---------|---------|
| `out of gas during initialization` | Конструктор занадто важкий | Перенеси логіку в `onDeployment()`, використай `runtime: "stub"` |
| `Funding transaction not created` | Таймаут підпису або мало балансу | Додай retry логіку, перевір баланс гаманця |
| `signer is not allowed` | Передаєш signer в `sendTransaction()` | Видали `signer` і `mldsaSigner` з параметрів |
| `Method not found` | ABI не збігається з контрактом | Синхронізуй ABI з методами задеплоєного контракту |
| `OP_NET: Invalid contract` | Немає байткоду за адресою | Перевір що деплой успішний, звір адресу |
| NPM install падає з `@rc` | Неправильний синтаксис версії | Використовуй `"^1.0.0-rc.1"`, а не `"^1.0.0@rc"` |
| Build output відсутній | Неправильний `asconfig.json` | Перевір `outFile`, переконайся що `--config asconfig.json` в build скрипті |

---

## Чекліст Перед Деплоєм

- [ ] `asconfig.json`: без `extends`, `runtime: "stub"`, всі 7 `enable` флагів, `transform` встановлено
- [ ] `package.json`: `build` скрипт використовує `--config asconfig.json`
- [ ] Конструктор: ТІЛЬКИ `new StoredU256(...)`, `new AddressMemoryMap(...)`, тощо
- [ ] `onDeployment()`: спочатку викликає `super.onDeployment(_calldata)`
- [ ] `index.ts`: експортує функцію `abort` і фабрику `Blockchain.contract`
- [ ] `.env`: MNEMONIC встановлено, NETWORK=testnet, RPC_URL правильний
- [ ] Гаманець має достатньо сатів (мінімум 600k+ для деплою)
- [ ] `npm run build` успішний і файл `build/*.wasm` існує
- [ ] Немає `while` циклів в контракті — тільки обмежені `for` цикли
- [ ] Всі цикли мають відому верхню межу (напр., `i < 10`)

---

## Швидка Довідка: Типи Storage

| Тип | Використання | Приклад |
|-----|-------------|---------|
| `StoredU256` | Одне значення uint256 | `new StoredU256(pointer, EMPTY_POINTER)` |
| `StoredAddress` | Одна адреса | `new StoredAddress(pointer)` |
| `StoredBoolean` | Один boolean | `new StoredBoolean(pointer, false)` |
| `AddressMemoryMap` | Мапа address → u256 | `new AddressMemoryMap(pointer)` |
| `StoredMapU256` | Мапа u256 → u256 | `new StoredMapU256(pointer)` |

### Алокація pointer'ів:
```typescript
const MY_POINTER: u16 = Blockchain.nextPointer;  // Автоматично інкрементується
```

---

*Останнє оновлення: Лютий 2026*  
*На основі успішного деплою контракту BitcoinActivation на OP_NET testnet.*
