# 🗳️ Stellar Blockchain Voting App

A decentralized voting application built on the Stellar blockchain, enabling secure, transparent, and tamper-proof elections with wallet-based authentication.

---

## 🚀 Features

* 🔐 **Wallet Integration** – Users authenticate using Stellar wallets
* ⛓️ **On-Chain Voting** – Votes are recorded as irreversible blockchain transactions
* 📊 **Real-Time Results** – Live vote counts and percentage tracking
* 🧾 **Transaction Confirmation** – Users verify before submitting votes
* 🏆 **Winner Detection** – Automatically displays election results when voting closes
* 🎯 **Clean UI** – Interactive and responsive React-based interface

---

## 🛠️ Tech Stack

* **Frontend:** React.js
* **Blockchain:** Stellar (Testnet)
* **State Management:** React Context API
* **Styling:** CSS

---

## 📂 Project Structure

```
client/
├── src/
│   ├── pages/
│   │   └── VotePage.jsx
│   ├── StellarContext.js
│   ├── App.js
│   └── index.js
├── public/
├── package.json
└── README.md
```

---

## ⚙️ How It Works

1. User connects their Stellar wallet
2. Elections and candidates are fetched from the blockchain
3. User selects a candidate
4. A confirmation modal appears
5. Vote is signed and submitted as a Stellar transaction
6. Results update in real-time

---

## ▶️ Getting Started

### 1. Clone the repository

```
git clone https://github.com/codenoodle23/stellar-voting-app.git
cd stellar-voting-app/client
```

### 2. Install dependencies

```
npm install
```

### 3. Run the app

```
npm start
```

App will run at:

```
http://localhost:3000
```

---

## 🌐 Deployment

You can deploy this project easily using:

* Vercel
* Netlify

---

## 📸 Screenshots

*Add screenshots of your UI here (recommended for better presentation)*

---

## 🔮 Future Improvements

* 🔗 Stellar transaction hash + explorer integration
* 📱 Mobile responsiveness improvements
* 🔔 Toast notifications for transaction status
* 🧠 Smart contract enhancements for election logic

---

## 👨‍💻 Author

**Anup Badiger**

---

## 📜 License

This project is open-source and available under the MIT License.
