
// Wait until the webpage has loaded
document.addEventListener("DOMContentLoaded", function () {

    // Select all navigation links
    const navLinks = document.querySelectorAll(".nav-links a");

    // Add smooth navigation
    navLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            console.log("Navigating to:", link.textContent);
        });
    });

    // Welcome message
    console.log("Welcome to Clement Kipkorir's Portfolio!");

});
// BACK TO TOP FUNCTIONALITY

const backToTop = document.getElementById("backToTop");

window.addEventListener("scroll", function () {

    if (window.scrollY > 300) {
        backToTop.style.display = "block";
    } else {
        backToTop.style.display = "none";
    }

});

backToTop.addEventListener("click", function () {

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});
// BUSINESS CARD AUTOMATIC SLIDESHOW

document.querySelectorAll(".project-slideshow").forEach(slideshow => {

    const slides = slideshow.querySelectorAll(".slide");
    let currentSlide = 0;

    setInterval(() => {

        slides[currentSlide].classList.remove("active");

        currentSlide = (currentSlide + 1) % slides.length;

        slides[currentSlide].classList.add("active");

    }, 3000);

});