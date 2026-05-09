const qrImage = document.getElementById("qrImage");
const qrLoading = document.getElementById("qrLoading");
const statusPill = document.getElementById("statusPill");
const statusText = document.getElementById("statusText");
const expiresAt = document.getElementById("expiresAt");
const countdown = document.getElementById("countdown");

let currentQr = null;
let refreshTimer = null;
let countdownTimer = null;
let isLoading = false;
let serverTimeOffsetMs = 0;

function formatDateTime(value) {
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "medium"
  }).format(new Date(value));
}

function setStatus(text, isError = false) {
  statusText.textContent = text;
  statusPill.classList.toggle("is-error", isError);
}

function setLoading(isVisible) {
  qrLoading.classList.toggle("is-hidden", !isVisible);
}

function getServerNowMs() {
  return Date.now() + serverTimeOffsetMs;
}

function scheduleRefresh(expiresAtValue) {
  window.clearTimeout(refreshTimer);

  const expiresAtTime = new Date(expiresAtValue).getTime();
  const delay = Math.max(0, expiresAtTime - getServerNowMs() + 350);

  refreshTimer = window.setTimeout(() => {
    loadQrCode();
  }, delay);
}

function startCountdown(expiresAtValue) {
  window.clearInterval(countdownTimer);

  const tick = () => {
    const remainingSeconds = Math.max(
      0,
      Math.ceil((new Date(expiresAtValue).getTime() - getServerNowMs()) / 1000)
    );

    countdown.textContent = `${remainingSeconds} detik`;

    if (remainingSeconds === 0) {
      setStatus("Refresh");
    }
  };

  tick();
  countdownTimer = window.setInterval(tick, 1000);
}

async function loadQrCode() {
  if (isLoading) {
    return;
  }

  isLoading = true;
  setStatus("Memuat");
  setLoading(true);

  try {
    const response = await fetch(`/api/qr-codes/display/current?t=${Date.now()}`);

    if (!response.ok) {
      throw new Error("QR tidak bisa dimuat");
    }

    const body = await response.json();
    currentQr = body.data;
    serverTimeOffsetMs = new Date(currentQr.serverTime).getTime() - Date.now();

    qrImage.classList.remove("is-loaded");
    qrImage.src = currentQr.qrImageDataUrl;
    expiresAt.textContent = formatDateTime(currentQr.expiresAt);
    scheduleRefresh(currentQr.expiresAt);
    startCountdown(currentQr.expiresAt);
    setStatus("Aktif");
  } catch (error) {
    currentQr = null;
    setStatus("Gagal", true);
    expiresAt.textContent = "-";
    countdown.textContent = "-";
    window.clearTimeout(refreshTimer);
    refreshTimer = window.setTimeout(loadQrCode, 5000);
  } finally {
    isLoading = false;
  }
}

qrImage.addEventListener("load", () => {
  qrImage.classList.add("is-loaded");
  setLoading(false);
});

document.addEventListener("visibilitychange", () => {
  if (!document.hidden && currentQr) {
    const isExpired = new Date(currentQr.expiresAt).getTime() <= getServerNowMs();

    if (isExpired) {
      loadQrCode();
    }
  }
});

loadQrCode();
