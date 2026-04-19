// ===== CONFIG =====
const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const abi = [
  {
    inputs: [
      { type: "string", name: "id" },
      { type: "string", name: "name" },
      { type: "string", name: "course" },
      { type: "string", name: "hash" }
    ],
    name: "addCertificate",
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ type: "string", name: "id" }],
    name: "verifyCertificate",
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [],
    name: "getBalance",
    outputs: [{ type: "uint256" }],
    stateMutability: "view",
    type: "function"
  },
  {
    inputs: [{ type: "address", name: "user" }],
    name: "addBalance",
    stateMutability: "nonpayable",
    type: "function"
  },
  {
    inputs: [{ type: "string", name: "" }],
    name: "certificates",
    outputs: [
      { type: "string", name: "name" },
      { type: "string", name: "course" },
      { type: "string", name: "hash" },
      { type: "bool", name: "exists" }
    ],
    stateMutability: "view",
    type: "function"
  },
  {
  inputs: [],
  name: "deductExportGas",
  stateMutability: "nonpayable",
  type: "function"
}
];

let provider, signer, contract;

// ===== INIT =====
async function init() {
  provider = new ethers.providers.JsonRpcProvider("http://127.0.0.1:8545");
  await provider.getNetwork();

  const accounts = await provider.listAccounts();
  signer = provider.getSigner(accounts[0]);

  contract = new ethers.Contract(contractAddress, abi, signer);
}

// ===== NAVIGATION =====
function showSection(section) {
  document.getElementById("issuerSection").style.display =
    section === "issuer" ? "block" : "none";

  document.getElementById("verifierSection").style.display =
    section === "verifier" ? "block" : "none";

  document.getElementById("subtitle").innerText =
  section === "issuer"
    ? "🎓 Issuer Dashboard"
    : "🔍 Verifier Dashboard";
}

// ===== HASH =====
async function generateFileHash(file) {
  const buffer = await file.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map(b => b.toString(16).padStart(2, "0"))
    .join("");
}

// ===== PREVIEW =====
function previewFile() {
  const file = document.getElementById("fileInput").files[0];
  const preview = document.getElementById("preview");

  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    preview.src = e.target.result;
    preview.style.display = "block";
  };
  reader.readAsDataURL(file);
}

function previewVerifyFile() {
  const file = document.getElementById("verifyFile").files[0];
  const preview = document.getElementById("verifyPreview");

  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    preview.src = e.target.result;
    preview.style.display = "block";
  };
  reader.readAsDataURL(file);
}

// ===== BALANCE =====
async function getBalance() {
  const contractBal = await contract.getBalance();
  const addr = await signer.getAddress();
  const ethBal = await provider.getBalance(addr);

  document.getElementById("balance").innerText =
    `Contract Balance: ${contractBal}\nETH: ${ethers.utils.formatEther(ethBal)} ETH`;
}

// ===== ADD BALANCE =====
async function addBalanceUI() {
  const addr = await signer.getAddress();
  const tx = await contract.addBalance(addr);
  await tx.wait();
  alert("Balance added ✅");
}

// ===== ISSUE =====
async function addCert() {
  const id = document.getElementById("id").value.trim();
  const name = document.getElementById("name").value.trim();
  const course = document.getElementById("course").value.trim();
  const file = document.getElementById("fileInput").files[0];

  if (!id || !name || !course) {
    alert("Fill all fields ⚠️");
    return;
  }

  let hash = file
    ? await generateFileHash(file)
    : btoa(id + name + course + Date.now());

  const tx = await contract.addCertificate(id, name, course, hash);
  await tx.wait();

  alert("Certificate Issued ✅");

  document.getElementById("id").value = "";
  document.getElementById("name").value = "";
  document.getElementById("course").value = "";
  document.getElementById("fileInput").value = "";
  document.getElementById("preview").style.display = "none";
}

// ===== EXCEL UPLOAD =====
async function uploadExcel() {
  const file = document.getElementById("excelInput").files[0];

  if (!file) {
    alert("Upload Excel ⚠️");
    return;
  }

  const data = await file.arrayBuffer();
  const workbook = XLSX.read(data);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet);

  for (let row of rows) {
    const id = String(row.id || row.ID || "").trim();
    const name = String(row.name || row.Name || "");
    const course = String(row.course || row.Course || "");

    if (!id) continue;

    const hash = btoa(id + name + course + Date.now());

    const tx = await contract.addCertificate(id, name, course, hash);
    await tx.wait();
  }

  alert("Excel Uploaded ✅");
  document.getElementById("excelInput").value = "";
}

// ===== TABLE =====
function addRow(id, name, course, status) {
  const table = document.getElementById("tableBody");

  const row = `
    <tr>
      <td>${id}</td>
      <td>${name || "-"}</td>
      <td>${course || "-"}</td>
      <td>${status}</td>
    </tr>
  `;

  table.innerHTML += row;
}

function clearTable() {
  document.getElementById("tableBody").innerHTML = "";
}

// ===== VERIFY =====
async function verifyCert() {
  try {
    const id = document.getElementById("vid").value.trim();
    const file = document.getElementById("verifyFile").files[0];

    if (!id) {
      alert("Enter ID ⚠️");
      return;
    }

    await contract.verifyCertificate(id);

    const cert = await contract.certificates(id);

    if (!cert.exists) {
      addRow(id, "-", "-", "🔴 NOT FOUND");
      return;
    }

    if (file) {
      const hash = await generateFileHash(file);

      if (hash === cert.hash) {
        addRow(id, cert.name, cert.course, "🟢 REAL");
      } else {
        addRow(id, cert.name, cert.course, "🔴 TAMPERED");
      }
    } else {
      addRow(id, cert.name, cert.course, "🟢 VALID");
    }

  } catch (e) {
    console.error(e);
    alert("Verify failed ❌");
  }
}

// ===== BULK VERIFY =====
async function bulkVerify() {
  try {
    const file = document.getElementById("verifyExcel").files[0];

    if (!file) {
      alert("Upload Excel ⚠️");
      return;
    }

    const data = await file.arrayBuffer();
    const workbook = XLSX.read(data);
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    for (let row of rows) {
      const id = String(row.id || row.ID || "").trim();

      if (!id) continue;

      await contract.verifyCertificate(id);

      const cert = await contract.certificates(id);

      if (cert.exists) {
        addRow(id, cert.name, cert.course, "🟢 REAL");
      } else {
        addRow(id, "-", "-", "🔴 FORGED");
      }
    }

    document.getElementById("verifyExcel").value = "";

  } catch (e) {
    console.error(e);
    alert("Bulk verify failed ❌");
  }
}
async function exportPDF() {
  try {
    // deduct gas
    const tx = await contract.deductExportGas();
    await tx.wait();

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();

    let y = 10;

    doc.text("Certificate Verification Report", 10, y);
    y += 10;

    const rows = document.querySelectorAll("#tableBody tr");

    rows.forEach((row, index) => {
      const cols = row.querySelectorAll("td");

      const text = `${cols[0].innerText} | ${cols[1].innerText} | ${cols[2].innerText} | ${cols[3].innerText}`;
      doc.text(text, 10, y);
      y += 10;
    });

    doc.save("verification_report.pdf");

    alert("PDF Exported ✅ (Gas Deducted)");

  } catch (e) {
    console.error(e);
    alert("Export failed ❌");
  }
}

// ===== LOAD =====
window.onload = init;