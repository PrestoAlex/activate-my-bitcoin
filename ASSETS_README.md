# 🎨 Assets Guide

## 📁 Folder Structure

```
assets/
├── images/
│   ├── logo.png              # Main Bitcoin logo (200x200px)
│   ├── background.png        # Background image (1920x1080px)
│   ├── btc_icon.png         # Bitcoin icon for buttons (64x64px)
│   ├── wallet_icon.png      # Wallet icon (64x64px)
│   ├── flame_icon.png       # Flame animation icon (64x64px)
│   └── activate_button.png  # Button graphic (400x100px)
└── sounds/
    ├── activate.mp3         # Activation sound (~1-2 seconds)
    ├── connect.mp3          # Wallet connect sound (~0.5 seconds)
    └── error.mp3            # Error sound (~0.5 seconds)
```

## 🖼️ Image Specifications

### logo.png
- **Size**: 200x200px
- **Format**: PNG with transparency
- **Usage**: Main header logo
- **Style**: Bitcoin-themed, circular preferred
- **Colors**: Orange/Yellow gradient recommended

### background.png
- **Size**: 1920x1080px (Full HD)
- **Format**: PNG or JPG
- **Usage**: Full-screen background
- **Style**: Dark theme, subtle pattern
- **Opacity**: Will be displayed at 30% opacity

### btc_icon.png
- **Size**: 64x64px
- **Format**: PNG with transparency
- **Usage**: Button icons
- **Style**: Bitcoin symbol (₿)
- **Colors**: Orange/Yellow

### wallet_icon.png
- **Size**: 64x64px
- **Format**: PNG with transparency
- **Usage**: Wallet info display
- **Style**: Wallet/purse icon
- **Colors**: Yellow/Gold

### flame_icon.png
- **Size**: 64x64px
- **Format**: PNG with transparency
- **Usage**: Activation button animation
- **Style**: Flame/fire icon
- **Animation**: Will flicker via CSS

### activate_button.png
- **Size**: 400x100px
- **Format**: PNG
- **Usage**: Optional button background
- **Style**: Gradient background
- **Note**: CSS handles most styling

## 🔊 Sound Specifications

### activate.mp3
- **Duration**: 1-2 seconds
- **Type**: Power-up/success sound
- **Volume**: Medium
- **Style**: Positive, energetic
- **Examples**: 
  - Coin collect sound
  - Power-up chime
  - Success bell

### connect.mp3
- **Duration**: 0.5-1 second
- **Type**: Click/connect sound
- **Volume**: Soft
- **Style**: Subtle, professional
- **Examples**:
  - Button click
  - Connection beep
  - Soft pop

### error.mp3
- **Duration**: 0.5-1 second
- **Type**: Error/fail sound
- **Volume**: Medium
- **Style**: Alert, but not harsh
- **Examples**:
  - Error buzz
  - Negative beep
  - Warning tone

## 🎨 Design Guidelines

### Color Palette
```css
Primary Orange: #f7931a
Primary Yellow: #ffb800
White: #ffffff
Dark Background: #1a1a1a
Card Background: rgba(26, 26, 26, 0.9)
Success Green: #00ff88
Error Red: #ff4444
```

### Style Recommendations
- **Minimalist**: Clean, simple designs
- **Meme-friendly**: Fun, engaging visuals
- **Bitcoin-themed**: Orange, yellow, ₿ symbol
- **Modern**: Flat design, gradients
- **High contrast**: Readable on dark backgrounds

## 🔄 How to Replace Assets

### Step 1: Prepare Your Assets
1. Create/download your custom images
2. Resize to recommended dimensions
3. Optimize file sizes (use TinyPNG, etc.)
4. Convert to specified formats

### Step 2: Replace Files
Simply replace the files in the `/assets` folder:

```bash
# Images
/assets/images/logo.png          → Your logo
/assets/images/background.png    → Your background
/assets/images/btc_icon.png      → Your BTC icon
/assets/images/wallet_icon.png   → Your wallet icon
/assets/images/flame_icon.png    → Your flame icon

# Sounds
/assets/sounds/activate.mp3      → Your activation sound
/assets/sounds/connect.mp3       → Your connect sound
/assets/sounds/error.mp3         → Your error sound
```

### Step 3: Test
1. Run `npm run dev`
2. Check all images load correctly
3. Test sound playback
4. Verify animations work
5. Check mobile responsiveness

## 📐 Image Optimization

### Tools
- **TinyPNG**: https://tinypng.com/ (compress PNGs)
- **Squoosh**: https://squoosh.app/ (image optimization)
- **SVGOMG**: https://jakearchibald.github.io/svgomg/ (SVG optimization)

### Best Practices
- Keep images under 500KB each
- Use PNG for transparency
- Use JPG for photos
- Consider WebP for better compression
- Optimize before deployment

## 🎵 Audio Optimization

### Tools
- **Audacity**: Free audio editor
- **Online Audio Converter**: https://online-audio-converter.com/

### Best Practices
- Keep sounds under 100KB
- Use MP3 format (128kbps is fine)
- Normalize volume levels
- Remove silence at start/end
- Test on different devices

## 🎨 Free Resources

### Images
- **Unsplash**: https://unsplash.com/ (free photos)
- **Flaticon**: https://www.flaticon.com/ (free icons)
- **Freepik**: https://www.freepik.com/ (free graphics)
- **IconFinder**: https://www.iconfinder.com/ (icons)

### Sounds
- **Freesound**: https://freesound.org/ (free sound effects)
- **Zapsplat**: https://www.zapsplat.com/ (free SFX)
- **Mixkit**: https://mixkit.co/free-sound-effects/ (free sounds)

### Design Tools
- **Figma**: https://www.figma.com/ (design tool)
- **Canva**: https://www.canva.com/ (easy graphics)
- **Photopea**: https://www.photopea.com/ (online Photoshop)

## ✅ Asset Checklist

Before going live, ensure:
- [ ] All placeholder images replaced
- [ ] All images optimized for web
- [ ] Images display correctly on all screen sizes
- [ ] All placeholder sounds replaced
- [ ] Sounds play correctly
- [ ] Sound volumes are balanced
- [ ] No copyright issues with assets
- [ ] Assets load quickly
- [ ] Fallbacks in place if assets fail to load

## 🚀 Advanced Tips

### Using SVG Instead of PNG
For icons, consider SVG for:
- Infinite scalability
- Smaller file sizes
- Better quality
- Easy color changes via CSS

### Animated Assets
- Use CSS animations for icons
- Consider Lottie for complex animations
- Keep file sizes small
- Test performance on mobile

### Lazy Loading
For better performance:
```javascript
<img loading="lazy" src="/assets/images/background.png" alt="Background">
```

---

**Ready to customize? Replace the assets and make it yours! 🎨**
