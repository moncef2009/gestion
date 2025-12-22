export function listenBarcode(onScan) {
  let buffer = "";
  let lastTime = 0;

  const handleKeydown = (e) => {
    const now = Date.now();
    if (now - lastTime > 100) buffer = "";
    lastTime = now;

    if (e.key === "Enter") {
      if (buffer.length > 0) onScan(buffer);
      buffer = "";
      return;
    }

    if (e.key.length === 1) buffer += e.key;
  };

  window.addEventListener("keydown", handleKeydown);
  return () => window.removeEventListener("keydown", handleKeydown);
}
