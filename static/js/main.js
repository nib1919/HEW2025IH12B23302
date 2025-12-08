// const userMenu = document.getElementById("userMenu");
// const trigger = document.querySelector(".hamburger");

// trigger.addEventListener("click", () => {
//   userMenu.style.display = 
//     userMenu.style.display === "flex" ? "none" : "flex";
// });

const menuBtn = document.getElementById("menuBtn");
const dropdown = document.getElementById("dropdownMenu");

menuBtn.addEventListener("click", () => {
    dropdown.style.display = 
        dropdown.style.display === "flex" ? "none" : "flex";
});


document.addEventListener("click", (e) => {
    if (!menuBtn.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.style.display = "none";
    }
});
