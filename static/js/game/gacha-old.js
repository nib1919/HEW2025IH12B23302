document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("gacha-canvas");
  const ctx = canvas.getContext("2d");

  if (!canvas || !ctx) return;

  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const redirectUrl = canvas.dataset.redirectUrl;

  const items = ["10%引き券", "5%引き券", "ハズレ"];
  const weights = [0.1, 0.2, 0.7];
  let spinning = false;
  let selectedItem = null;

  function drawCenterPrompt() {
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);
    ctx.font = "32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("真ん中を押してね", canvasWidth / 2, canvasHeight / 2);
  }

  function drawResult() {
    const rand = Math.random();
    let sum = 0;
    for (let i = 0; i < items.length; i++) {
      sum += weights[i];
      if (rand < sum) return items[i];
    }
    return items[items.length - 1];
  }

  function dropItem(item, callback) {
    let yPos = 0;
    function drop() {
      ctx.clearRect(0, 0, canvasWidth, canvasHeight);
      ctx.font = "40px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item, canvasWidth / 2, yPos);
      yPos += 5;
      if (yPos < canvasHeight / 2 + 50) {
        requestAnimationFrame(drop);
      } else {
        ctx.clearRect(0, 0, canvasWidth, canvasHeight);
        ctx.fillText("結果: " + item, canvasWidth / 2, canvasHeight / 2);
      
        // ✅ 当選した割引券をサーバーに送信
        if (item === "10%引き券" || item === "5%引き券") {
          fetch("/apply_discount", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ coupon: item }),
          });
        }
      
        if (callback) callback();
      }
    }
    drop();
  }


  function startGacha() {
    if (spinning) return;
    spinning = true;
    selectedItem = drawResult();
    dropItem(selectedItem, () => {
      setTimeout(() => {
        window.location.href = redirectUrl;
      }, 2000);
    });
  }

  canvas.addEventListener("click", startGacha);

  drawCenterPrompt();
});