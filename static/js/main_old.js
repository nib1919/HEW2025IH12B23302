document.addEventListener("DOMContentLoaded", () => {

  // Get Flask-generated paths
  const data = document.getElementById("banner-data").dataset;

  const banners = [
    { img: data.banner1, link: "#" },
    { img: data.banner2, link: "#" },
    { img: data.banner3, link: "#" },
  ];

  const wrapper = document.getElementById("banner-wrapper");

  banners.forEach(banner => {
    const a = document.createElement("a");
    a.href = banner.link;
    a.className = "banner";
    a.innerHTML = `<img src="${banner.img}" alt="バナー">`;
    wrapper.appendChild(a);
  });

  // simple horizontal scroll animation
  let offset = 0;
  setInterval(() => {
    offset -= 1;
    wrapper.style.transform = `translateX(${offset}px)`;

    if (Math.abs(offset) > wrapper.scrollWidth / 2) {
      offset = 0;
    }
  }, 30);
});