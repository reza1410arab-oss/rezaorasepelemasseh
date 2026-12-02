
const inputData = document.getElementById("inputData");
const totalData = document.getElementById("totalData");
const totalNominal = document.getElementById("totalNominal");
const statusMessage = document.getElementById("statusMessage");

const processBtn = document.getElementById("processBtn");
const clearBtn = document.getElementById("clearBtn");
const copyNameIdBtn = document.getElementById("copyNameIdBtn");
const copyNominalBtn = document.getElementById("copyNominalBtn");

let records = [];

function cleanNominal(value) {
  return value.replace(/\D/g, "");
}

function formatNumber(value) {
  return Number(value || 0).toLocaleString("id-ID");
}

function parseRecords(rawText) {
  const lines = rawText
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(line => line !== "");

  const result = [];
  let index = 0;

  while (index < lines.length) {
    const fields = lines[index]
      .split("\t")
      .map(value => value.trim())
      .filter(Boolean);

    if (fields.length < 3) {
      index++;
      continue;
    }

    const userId = fields[0];
    const accountName = fields[1].toLowerCase();

    // Lewati baris identitas.
    index++;

    // Lewati nomor rekening.
    if (index >= lines.length) break;
    index++;

    // Ambil nominal.
    if (index >= lines.length) break;

    const nominal = cleanNominal(lines[index]);
    index++;

    if (!userId || !accountName || !nominal) {
      continue;
    }

    result.push({
      accountName,
      userId,
      nominal
    });
  }

  return result;
}

function renderResults() {
  totalData.textContent = records.length;

  const total = records.reduce((sum, record) => {
    return sum + Number(record.nominal);
  }, 0);

  totalNominal.textContent = formatNumber(total);

  statusMessage.textContent = records.length
    ? `${records.length} data berhasil diproses dan siap disalin.`
    : "Belum ada data yang valid.";
}

// PROSES DATA
processBtn.addEventListener("click", () => {
  records = parseRecords(inputData.value);
  renderResults();
});

// BERSIHKAN DATA
clearBtn.addEventListener("click", () => {
  inputData.value = "";
  records = [];

  totalData.textContent = "0";
  totalNominal.textContent = "0";
  statusMessage.textContent = "Belum ada data yang diproses";
});

// FUNGSI COPY
async function copyText(text, button, originalLabel) {
  if (!text) {
    statusMessage.textContent = "Belum ada data untuk disalin!";
    return;
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const temporary = document.createElement("textarea");

      temporary.value = text;
      temporary.style.position = "fixed";
      temporary.style.opacity = "0";

      document.body.appendChild(temporary);
      temporary.select();

      const success = document.execCommand("copy");
      temporary.remove();

      if (!success) {
        throw new Error("Copy gagal");
      }
    }

    button.textContent = "🥶 BERHASIL DI COPY!";
    statusMessage.textContent = "Data berhasil disalin.";

    setTimeout(() => {
      button.textContent = originalLabel;
    }, 1500);

  } catch (error) {
    statusMessage.textContent = "Gagal menyalin data. Coba lagi.";
  }
}

// COPY NAMA REKENING + USER ID
// Data terbaru berada di baris paling bawah Excel.
copyNameIdBtn.addEventListener("click", () => {
  const text = [...records]
    .reverse()
    .map(record => `${record.accountName}\t${record.userId}`)
    .join("\n");

  copyText(
    text,
    copyNameIdBtn,
    "🥶 COPY NAMA REKENING + USER ID"
  );
});

// COPY NOMINAL DENGAN FORMAT (306.000)
// Urutannya sama dengan nama rekening + user ID.
copyNominalBtn.addEventListener("click", () => {
  const text = [...records]
    .reverse()
    .map(record => {
      const nominal = Number(record.nominal).toLocaleString("id-ID");
      return `(${nominal})`;
    })
    .join("\n");

  copyText(
    text,
    copyNominalBtn,
    "🥶 COPY NOMINAL"
  );
});
