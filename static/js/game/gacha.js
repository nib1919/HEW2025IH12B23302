document.addEventListener("DOMContentLoaded", () => {
  const btn = document.getElementById("gachaBtn");
  const video = document.getElementById("gachaVideo");
  const result = document.getElementById("result");

  if (!btn || !video || !result) {
    console.error("[gacha] elements not found", { btn, video, result });
    return;
  }

  const drawUrl = btn.dataset.drawUrl || "/draw";
  console.log("[gacha] ready. drawUrl =", drawUrl);

  btn.addEventListener("click", () => {
    console.log("[gacha] click");
    result.textContent = "";

    video.style.display = "block";
    video.currentTime = 0;

    const p = video.play();
    if (p && typeof p.catch === "function") {
      p.catch((err) => console.error("[gacha] video.play() failed:", err));
    }
  });

  video.addEventListener("ended", async () => {
    console.log("[gacha] video ended -> fetch");
    try {
      const res = await fetch(drawUrl, { method: "GET" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const data = await res.json();
      result.textContent = "報酬：" + data.reward;
    } catch (err) {
      console.error("[gacha] fetch failed:", err);
      result.textContent = "通信エラーが発生しました";
    }
  });
});