# ZEROPOINT / Trustpay platform

## Overview
Trustpay (ZEROPOINT) is a decentralized Web3 financial platform built with a robust frontend and a Node.js/Express backend that interacts with a blockchain using `ethers.js` and `hardhat`. The platform allows users to manage their crypto assets, subscriptions, rewards, and everyday payments through a seamless interface.

## Project Structure

### Frontend Interfaces
The platform provides several HTML-based frontend pages for different user flows:
- **Dashboard (`Trustpay dash.html`)**: The main overview of the user's account and activities.
- **Login (`trustpay_login_v12.html`)**: The authentication entry point for users.
- **Wallet (`trustpay_wallet_v4.html`)**: For managing digital assets and viewing balances.
- **Payments (`payments.html`)**: To facilitate sending and receiving of funds.
- **Subscriptions (`trustpay_subscription_v3.html`)**: To manage recurring payments and services.
- **Rewards (`trustpay_rewards_v4.html`)**: To track and claim loyalty rewards.
- **About Us (`aboutus.html`)**: Information about the platform.

### Backend Services
The backend is driven by an Express.js server (`server.js`) that provides RESTful APIs to the frontend and acts as a bridge to the blockchain.

Key endpoints:
- `POST /api/intent/create`: Creates a new transaction intent on the blockchain.
- `GET /api/intent/:id`: Retrieves the status of a specific intent.
- `GET /api/transactions`: Fetches recent transactions for auditing.

The backend communicates with the blockchain via a dedicated service located in `services/blockchainService.js`.

### Smart Contracts & Configuration
- **Hardhat Configuration**: `hardhat.config.js` sets up the local development environment and network configurations.
- **Contracts**: Located in the `contracts/` directory.
- **Scripts**: Automation and deployment scripts in the `scripts/` directory.

## Prerequisites
- Node.js (v14 or higher)
- npm (Node Package Manager)
- A local Ethereum network (like Hardhat local node) or a connection to a testnet/mainnet.

## Installation & Setup

1. **Install Dependencies**
   Navigate to the project root and run:
   ```bash
   npm install
   ```
   This will install all required packages including `express`, `cors`, `ethers`, and `hardhat`.

2. **Environment Variables**
   Ensure you have a `.env` file set up with the necessary configurations such as RPC URLs, private keys, and ports (e.g., `PORT=3000`).

3. **Start the Development Server**
   Start the backend server using:
   ```bash
   npm start
   ```
   Or explicitly:
   ```bash
   node server.js
   ```
   The backend will start running on `http://localhost:3000`.

4. **Access the Application**
   Open the various HTML files (starting with `trustpay_login_v12.html` or `Trustpay dash.html`) in your web browser to interact with the frontend.

## Technologies Used
- **Frontend**: HTML, vanilla CSS, and JavaScript.
- **Backend**: Node.js, Express.js, CORS.
- **Blockchain Details**: `ethers.js` for on-chain interactions and `hardhat` for localized Ethereum development environment and testing.

## License
ISC
