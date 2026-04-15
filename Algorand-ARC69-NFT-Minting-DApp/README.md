# 🎨 Algorand ARC69 NFT Minting DApp

A modern, responsive decentralized application for creating ARC69 NFTs on the Algorand blockchain. This DApp provides a seamless experience for uploading digital art to IPFS and minting NFTs with beautiful animations and intuitive user interface.

![Home Screen](https://github.com/user-attachments/assets/4a262e6c-adc9-4ebe-a5bb-15f275406d28)

## ✨ Features

- 🔗 **Wallet Integration**: Connect with Pera Wallet for secure transactions
- 📤 **IPFS Upload**: Upload artwork to IPFS via Pinata for decentralized storage
- 🎯 **NFT Minting**: Create ARC69 compliant NFTs on Algorand Testnet
- 📱 **Responsive Design**: Modern UI with glass morphism and smooth animations
- 🔍 **NFT Gallery**: View and manage your minted NFTs
- 🔎 **Search & Filter**: Advanced search and filtering capabilities
- 🌙 **Dark Theme**: Beautiful dark theme with gradient backgrounds
- ⚡ **Real-time Updates**: Live progress indicators and status updates

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Blockchain**: Algorand SDK, Pera Wallet Connect
- **Storage**: IPFS via Pinata
- **Icons**: Lucide React
- **Routing**: React Router DOM
- **Notifications**: React Hot Toast

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Pera Wallet** (mobile app or browser extension)
- **Pinata Account** (for IPFS storage)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone https://github.com/VJLIVE/Algorand-ARC69-NFT-Minting-DApp.git
cd Algorand-ARC69-NFT-Minting-DApp
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
VITE_PINATA_JWT_TOKEN=your_pinata_jwt_token_here
```

### 4. Get Pinata JWT Token

1. Visit [Pinata.cloud](https://pinata.cloud/)
2. Create an account or sign in
3. Go to **API Keys** section
4. Create a new JWT token with the following permissions:
   - `pinFileToIPFS`
   - `hashMetadata` (optional)
   - `hashPinPolicy` (optional)
5. Copy the JWT token and add it to your `.env` file

### 5. Start Development Server

```bash
npm run dev
# or
yarn dev
```

The application will be available at `http://localhost:5173`

## 🔧 Configuration

### Pinata Setup (Required)

1. **Create Pinata Account**:
   - Visit [https://pinata.cloud/](https://pinata.cloud/)
   - Sign up for a free account

2. **Generate JWT Token**:
   - Navigate to the **API Keys** section
   - Click **New Key**
   - Select **Admin** or configure specific permissions:
     - ✅ `pinFileToIPFS`
     - ✅ `hashMetadata`
   - Name your key (e.g., "NFT DApp")
   - Copy the generated JWT token

3. **Add to Environment**:
   ```env
   VITE_PINATA_JWT_TOKEN=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Pera Wallet Setup

1. **Mobile App**:
   - Download Pera Wallet from [App Store](https://apps.apple.com/app/pera-algo-wallet/id1459898525) or [Google Play](https://play.google.com/store/apps/details?id=com.algorand.android)
   - Create or import an Algorand wallet
   - Switch to **Testnet** in settings

2. **Browser Extension**:
   - Install [Pera Wallet Extension](https://chrome.google.com/webstore/detail/pera-wallet/dfkdjkdlikeabgfcejfngafbehjogpd)
   - Set up your wallet and switch to Testnet

3. **Get Testnet ALGO**:
   - Visit [Algorand Testnet Dispenser](https://algorand-testnet-dispenser.vercel.app/)
   - Enter your wallet address
   - Receive free testnet ALGO for transactions

## 💻 Usage Guide

### 1. Connect Your Wallet

1. Open the application
2. Click **Connect Wallet** in the navigation
3. Select Pera Wallet
4. Approve the connection in your wallet

### 2. Upload Artwork to IPFS

1. Navigate to **Mint NFT** page
2. In **Step 1: Upload Artwork**:
   - Click **Choose File** and select your image
   - Supported formats: JPG, PNG, GIF, SVG
   - Click **Upload to IPFS**
   - Wait for the upload confirmation

### 3. Mint Your NFT

1. In **Step 2: Mint NFT**:
   - **Unit Name**: Short identifier (e.g., "ART")
   - **Asset Name**: Full name of your NFT
   - **Total**: Number of copies (default: 1)
   - **Decimals**: Decimal places (default: 0)
2. Click **Mint NFT**
3. Approve the transaction in Pera Wallet
4. Wait for blockchain confirmation

### 4. View Your NFTs

1. Navigate to **My NFTs** page
2. Browse your collection
3. Use search and filters to organize
4. Click on any NFT for detailed view
5. Use **View on Explorer** to see blockchain details

## 📁 Project Structure

```
src/
├── components/
│   ├── Footer.tsx          # Application footer
│   ├── Navbar.tsx          # Navigation with wallet connection
│   ├── NFTForm.tsx         # NFT minting form
│   ├── NFTResult.tsx       # Mint result display
│   └── ProgressBar.tsx     # Loading progress indicator
├── context/
│   └── WalletContext.tsx   # Wallet state management
├── pages/
│   ├── Home.tsx           # Landing page
│   ├── Mint.tsx           # NFT minting page
│   ├── MyNFTs.tsx         # NFT gallery page
│   └── NFTDetails.tsx     # Individual NFT details
├── utils/
│   ├── algorand.ts        # Algorand blockchain utilities
│   ├── peraWallet.ts      # Pera Wallet configuration
│   └── PinataUpload.tsx   # IPFS upload component
├── App.tsx                # Main application component
├── main.tsx              # Application entry point
└── index.css             # Global styles
```

## 🎨 Features Breakdown

### Core Functionality

- **🔐 Wallet Integration**: Secure connection with Pera Wallet
- **📤 File Upload**: Drag-and-drop IPFS upload via Pinata
- **⛓️ Blockchain Minting**: ARC69 compliant NFT creation
- **📊 Progress Tracking**: Real-time transaction status
- **🖼️ NFT Gallery**: Beautiful grid and list view modes

### User Experience

- **🎭 Animations**: Smooth Framer Motion transitions
- **🔍 Search**: Real-time NFT search and filtering
- **📱 Responsive**: Mobile-first responsive design
- **🌙 Dark Mode**: Modern dark theme with gradients
- **🔔 Notifications**: Toast notifications for user feedback

### Technical Features

- **⚡ Performance**: Optimized with Vite and React 19
- **🛡️ Type Safety**: Full TypeScript implementation
- **🔧 State Management**: React Context for global state
- **📦 Bundle Optimization**: Efficient code splitting

## 🔧 Advanced Configuration

### Custom Algorand Network

To use a different Algorand network, modify `src/utils/algorand.ts`:

```typescript
// For MainNet
export const algodClient = new algosdk.Algodv2("", "https://mainnet-api.algonode.cloud", "");

// For Private Network
export const algodClient = new algosdk.Algodv2("your-token", "http://localhost:4001", "");
```

### Custom IPFS Gateway

Update the IPFS gateway in components:

```typescript
// In MyNFTs.tsx and NFTDetails.tsx
const ipfsUrl = `https://your-gateway.com/ipfs/${hash}`;
```

### Environment Variables

```env
# Required
VITE_PINATA_JWT_TOKEN=your_jwt_token

# Optional
VITE_ALGOD_SERVER=https://testnet-api.algonode.cloud
VITE_ALGOD_PORT=443
VITE_ALGOD_TOKEN=
```

## 📱 Mobile Support

The application is fully responsive and supports:

- **Touch Gestures**: Smooth touch interactions
- **Mobile Wallets**: Pera Wallet mobile app integration
- **Responsive Layout**: Optimized for all screen sizes
- **Touch-Friendly**: Large buttons and touch targets

## 🔧 Troubleshooting

### Common Issues

**1. Wallet Connection Failed**
```
Solution: Ensure Pera Wallet is installed and set to Testnet
```

**2. IPFS Upload Failed**
```
Check: Verify VITE_PINATA_JWT_TOKEN in .env file
Ensure: JWT token has correct permissions
```

**3. NFT Minting Failed**
```
Check: Sufficient ALGO balance in testnet wallet
Verify: Wallet is connected and approved transaction
```

**4. Images Not Loading**
```
Issue: IPFS gateway might be slow
Solution: Wait a few minutes or try refreshing
```

### Debug Mode

Enable debug logging by adding to your environment:

```env
VITE_DEBUG=true
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
# or
yarn build
```

### Deploy to Vercel

1. Connect your GitHub repository to Vercel
2. Add environment variables in Vercel dashboard:
   - `VITE_PINATA_JWT_TOKEN`
3. Deploy automatically on push to main branch

### Deploy to Netlify

1. Build the project: `npm run build`
2. Upload `dist` folder to Netlify
3. Configure environment variables in Netlify dashboard

## 🤝 Contributing

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit changes**: `git commit -m 'Add amazing feature'`
4. **Push to branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### Development Guidelines

- Use TypeScript for type safety
- Follow React best practices
- Write meaningful commit messages
- Test on both desktop and mobile
- Ensure responsive design

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Algorand Foundation** for the excellent blockchain platform
- **Pera Wallet** for seamless wallet integration
- **Pinata** for reliable IPFS infrastructure
- **React Team** for the amazing framework
- **Tailwind CSS** for beautiful styling utilities

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/VJLIVE/Algorand-ARC69-NFT-Minting-DApp/issues)
- **Discussions**: [GitHub Discussions](https://github.com/VJLIVE/Algorand-ARC69-NFT-Minting-DApp/discussions)
- **Discord**: [Algorand Discord](https://discord.gg/algorand)

## 🔗 Useful Links

- [Algorand Developer Portal](https://developer.algorand.org/)
- [ARC69 Standard](https://github.com/algorandfoundation/ARCs/blob/main/ARCs/arc-0069.md)
- [Pera Wallet Documentation](https://docs.perawallet.app/)
- [Pinata Documentation](https://docs.pinata.cloud/)
- [Algorand TestNet Dispenser](https://algorand-testnet-dispenser.vercel.app/)

---

**Happy Minting! 🎨✨**
