let device;
let uartRX;
let uartTX;

let x = 0, y = 0, z = 0;

let stabilityTime = 0;
let currentMovement = "Fermo";
let movementTime = 0;

let interval = null;

// UUID UART micro:bit
const UART_SERVICE = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
const UART_TX = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
const UART_RX = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';

async function connectMicrobit() {
  try {
    device = await navigator.bluetooth.requestDevice({
      filters: [{ namePrefix: 'BBC micro:bit' }],
      optionalServices: [UART_SERVICE]
    });

    device.addEventListener('gattserverdisconnected', onDisconnected);

    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(UART_SERVICE);

    uartTX = await service.getCharacteristic(UART_TX);
    uartRX = await service.getCharacteristic(UART_RX);

    await uartRX.startNotifications();
    uartRX.addEventListener('characteristicvaluechanged', handleData);

    document.getElementById("status").textContent = "Connesso ✔️";

    interval = setInterval(checkMovement, 1000);

  } catch (error) {
    alert("Errore connessione Bluetooth");
  }
}

function handleData(event) {
  const text = new TextDecoder().decode(event.target.value).trim();

  if (text.startsWith("x")) {
    x = parseInt(text.split(":")[1]);
    document.getElementById("x").textContent = x;
  }
  if (text.startsWith("y")) {
    y = parseInt(text.split(":")[1]);
    document.getElementById("y").textContent = y;
  }
  if (text.startsWith("z")) {
    z = parseInt(text.split(":")[1]);
    document.getElementById("z").textContent = z;
  }
}

function checkMovement() {

  let newMovement = "Fermo";

  // Destra/Sinistra
  if (Math.abs(x) > 400) {
    newMovement = "Destra/Sinistra";
  }

  // Corsa
  else if (Math.abs(x) > 300 && Math.abs(y) > 300) {
    newMovement = "Corsa";
  }

  // Fermo
  else {
    newMovement = "Fermo";
  }

  // Tempo movimento
  if (newMovement !== currentMovement) {
    currentMovement = newMovement;
    movementTime = 0;
  } else {
    movementTime++;
  }

  document.getElementById("movement").textContent = currentMovement;
  document.getElementById("moveTime").textContent = movementTime;

  // Equilibrio
  if (Math.abs(x) < 200 && Math.abs(y) < 200) {
    stabilityTime++;
    document.getElementById("timer").textContent = stabilityTime;

    if (stabilityTime === 5) {
      sendHeart();
    }
  } else {
    stabilityTime = 0;
    document.getElementById("timer").textContent = 0;
  }
}

async function sendHeart() {
  if (!uartTX) return;

  const encoder = new TextEncoder();
  await uartTX.writeValue(encoder.encode(">heart:<"));
}

function onDisconnected() {
  document.getElementById("status").textContent = "Disconnesso ❌";
  clearInterval(interval);
}
