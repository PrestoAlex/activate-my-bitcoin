# 🚀 Deployment Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 3. Build for Production
```bash
npm run build
```

## 📦 Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
vercel
```

3. **Follow the prompts**
- Select your project
- Configure settings
- Deploy!

## 🌐 Deploy to Netlify

1. **Install Netlify CLI**
```bash
npm install -g netlify-cli
```

2. **Build the project**
```bash
npm run build
```

3. **Deploy**
```bash
netlify deploy --prod --dir=dist
```

## 🔧 Environment Setup

### OP_NET Wallet Configuration

Make sure you have:
- OP_NET Wallet extension installed
- Connected to the correct network (testnet or mainnet)
- Some BTC for gas fees

### Smart Contract Deployment

1. **Compile the contract**
```bash
# Use your preferred Solidity compiler
solc contracts/BitcoinActivation.sol --bin --abi
```

2. **Deploy using the deploy script**
```javascript
import { deployContract } from './contracts/deploy.js';
const address = await deployContract();
console.log('Contract deployed at:', address);
```

3. **Update contract address in code**
Edit `src/contract.js` and add your deployed contract address:
```javascript
this.contractAddress = 'YOUR_CONTRACT_ADDRESS_HERE';
```

## 🎨 Customization Before Deploy

### Replace Placeholder Assets

**Important**: Replace these placeholder files with your actual assets:

1. **Images** (`/assets/images/`)
   - logo.png
   - background.png
   - btc_icon.png
   - wallet_icon.png
   - flame_icon.png

2. **Sounds** (`/assets/sounds/`)
   - activate.mp3 (power-up sound)
   - connect.mp3 (click sound)
   - error.mp3 (error buzz)

### Update Branding

Edit `index.html`:
```html
<title>Your App Name</title>
```

Edit `styles/main.css` for colors:
```css
:root {
    --bitcoin-orange: #f7931a;
    --bitcoin-yellow: #ffb800;
}
```

## 🔗 Connect to Live Data

To fetch real data from OPScan, the contract manager already includes:

```javascript
async fetchLiveDataFromOpscan() {
    const response = await fetch('https://opscan.org/api/transactions?network=op_testnet&limit=100');
    // Process data...
}
```

Enable this in `src/contract.js` by calling it in your polling function.

## ✅ Pre-Deployment Checklist

- [ ] Install OP_NET Wallet
- [ ] Replace placeholder images
- [ ] Replace placeholder sounds
- [ ] Deploy smart contract
- [ ] Update contract address in code
- [ ] Test wallet connection
- [ ] Test activation function
- [ ] Verify stats display
- [ ] Check leaderboard
- [ ] Test on mobile
- [ ] Build production version
- [ ] Deploy to hosting

## 🐛 Troubleshooting

### Wallet Not Connecting
- Ensure OP_NET Wallet is installed
- Check browser console for errors
- Verify wallet is unlocked
- Try refreshing the page

### Activation Not Working
- Check wallet has sufficient BTC
- Verify contract is deployed
- Check network connection
- Review browser console

### Assets Not Loading
- Verify file paths are correct
- Check vite.config.js publicDir setting
- Ensure files exist in /assets folder
- Clear browser cache

## 📊 Monitoring

After deployment, monitor:
- Transaction success rate
- User engagement
- Error logs
- Performance metrics

## 🔐 Security Notes

- Never commit private keys
- Use environment variables for sensitive data
- Test thoroughly on testnet first
- Audit smart contract before mainnet deployment

## 📱 Mobile Optimization

The app is responsive by default, but test on:
- iOS Safari
- Android Chrome
- Various screen sizes

## 🎯 Performance Tips

- Optimize images (compress PNGs)
- Minimize audio file sizes
- Enable caching
- Use CDN for assets
- Monitor bundle size

---

**Ready to deploy? Follow the steps above and activate Bitcoin! 🔥**
