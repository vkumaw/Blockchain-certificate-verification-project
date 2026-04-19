# 🎓 Blockchain Certificate Verification System

A decentralized application that issues and verifies academic certificates using smart contracts and hashing. It ensures data integrity and prevents certificate tampering while simulating gas usage in a local blockchain environment.

---

## 🛠 Tech Stack

* Solidity
* Hardhat (local blockchain)
* Ethers.js
* HTML, CSS, JavaScript

---

## ▶️ How to Run

```bash
npm install
npx hardhat node
```

Open new terminal:

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Update contract address in `frontend/app.js`, then:

```bash
cd frontend
npx serve .
```

Open: http://localhost:3000
