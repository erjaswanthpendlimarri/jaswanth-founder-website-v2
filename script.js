
/* ==========================================
   PUJA ORGANICS - FOUNDER WEBSITE
   Interactive 3D Effects and Animations
   ========================================== */

"use strict";

// ==========================================
// 1. FOOTER YEAR
// ==========================================

const yearElement = document.getElementById("year");

if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
}


// ==========================================
// 2. MOBILE NAVIGATION
// ==========================================

const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

if (menuToggle && navigation) {

    menuToggle.addEventListener("click", () => {
        const isOpen = navigation.classList.toggle("open");

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    });

    navigation.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {

            navigation.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        });
    });

    // Close menu when clicking outside
    document.addEventListener("click", event => {

        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            navigation.classList.remove("open");

            menuToggle.setAttribute(
                "aria-expanded",
                "false"
            );
        }
    });

}


// ==========================================
// 3. ACCESSIBILITY SETTINGS
// ==========================================

const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

let reducedMotion = reducedMotionQuery.matches;

reducedMotionQuery.addEventListener?.("change", event => {
    reducedMotion = event.matches;
});


// ==========================================
// 4. SCROLL REVEAL ANIMATIONS
// ==========================================

const revealElements = document.querySelectorAll(".reveal");

if (reducedMotion) {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

} else if ("IntersectionObserver" in window) {

    const revealObserver = new IntersectionObserver(
        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    observer.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        }
    );

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}


// ==========================================
// 5. INTERACTIVE 3D TILT CARDS
// ==========================================

const canUseTilt =
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !reducedMotion;

if (canUseTilt) {

    document.querySelectorAll(".tilt-card").forEach(card => {

        card.addEventListener("pointermove", event => {

            const rect = card.getBoundingClientRect();

            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateY =
                ((x - centerX) / centerX) * 5;

            const rotateX =
                ((centerY - y) / centerY) * 5;

            card.style.setProperty(
                "--rx",
                `${rotateX}deg`
            );

            card.style.setProperty(
                "--ry",
                `${rotateY}deg`
            );

        });

        card.addEventListener("pointerleave", () => {

            card.style.setProperty("--rx", "0deg");
            card.style.setProperty("--ry", "0deg");

        });

    });

}


// ==========================================
// 6. INTERACTIVE PARTICLE BACKGROUND
// ==========================================

const canvas = document.getElementById("particleCanvas");

if (canvas && canvas.getContext) {

    const ctx = canvas.getContext("2d");

    let particles = [];

    let width = window.innerWidth;
    let height = window.innerHeight;

    let animationFrame = null;

    const mouse = {
        x: null,
        y: null,
        radius: 130
    };


    // --------------------------------------
    // Canvas size
    // --------------------------------------

    function resizeCanvas() {

        width = window.innerWidth;
        height = window.innerHeight;

        const pixelRatio = Math.min(
            window.devicePixelRatio || 1,
            2
        );

        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;

        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;

        ctx.setTransform(
            pixelRatio,
            0,
            0,
            pixelRatio,
            0,
            0
        );

        createParticles();

        if (reducedMotion) {
            drawStaticParticles();
        }

    }


    // --------------------------------------
    // Create gold particles
    // --------------------------------------

    function createParticles() {

        particles = [];

        const particleCount = Math.min(
            75,
            Math.floor((width * height) / 14000)
        );

        for (let i = 0; i < particleCount; i++) {

            particles.push({

                x: Math.random() * width,
                y: Math.random() * height,

                radius: Math.random() * 2 + 0.5,

                speedX: (Math.random() - 0.5) * 0.5,
                speedY: (Math.random() - 0.5) * 0.5,

                opacity: Math.random() * 0.55 + 0.2

            });

        }

    }


    // --------------------------------------
    // Mouse movement
    // --------------------------------------

    window.addEventListener("pointermove", event => {

        mouse.x = event.clientX;
        mouse.y = event.clientY;

    }, { passive: true });


    window.addEventListener("pointerleave", () => {

        mouse.x = null;
        mouse.y = null;

    });


    // --------------------------------------
    // Draw particle connections
    // --------------------------------------

    function drawConnections() {

        for (let i = 0; i < particles.length; i++) {

            for (let j = i + 1; j < particles.length; j++) {

                const particle = particles[i];
                const other = particles[j];

                const dx = particle.x - other.x;
                const dy = particle.y - other.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                if (distance < 105) {

                    ctx.beginPath();

                    ctx.moveTo(particle.x, particle.y);

                    ctx.lineTo(other.x, other.y);

                    ctx.strokeStyle =
                        `rgba(217, 181, 109, ${
                            0.10 * (1 - distance / 105)
                        })`;

                    ctx.lineWidth = 0.6;

                    ctx.stroke();

                }

            }

        }

    }


    // --------------------------------------
    // Draw individual particles
    // --------------------------------------

    function drawParticle(particle) {

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle =
            `rgba(225, 190, 115, ${particle.opacity})`;

        ctx.fill();

    }


    // --------------------------------------
    // Move particles
    // --------------------------------------

    function updateParticles() {

        particles.forEach(particle => {

            particle.x += particle.speedX;
            particle.y += particle.speedY;

            if (
                particle.x < 0 ||
                particle.x > width
            ) {
                particle.speedX *= -1;
            }

            if (
                particle.y < 0 ||
                particle.y > height
            ) {
                particle.speedY *= -1;
            }


            // Mouse interaction

            if (
                mouse.x !== null &&
                mouse.y !== null
            ) {

                const dx = particle.x - mouse.x;
                const dy = particle.y - mouse.y;

                const distance = Math.sqrt(
                    dx * dx + dy * dy
                );

                if (
                    distance < mouse.radius &&
                    distance > 0
                ) {

                    const force =
                        (mouse.radius - distance) /
                        mouse.radius;

                    particle.x +=
                        (dx / distance) * force * 1.5;

                    particle.y +=
                        (dy / distance) * force * 1.5;

                }

            }

        });

    }


    // --------------------------------------
    // Static drawing for reduced motion
    // --------------------------------------

    function drawStaticParticles() {

        ctx.clearRect(0, 0, width, height);

        particles.forEach(drawParticle);

        drawConnections();

    }


    // --------------------------------------
    // Main animation loop
    // --------------------------------------

    function animateParticles() {

        if (reducedMotion) {
            drawStaticParticles();
            return;
        }

        ctx.clearRect(0, 0, width, height);

        updateParticles();

        drawConnections();

        particles.forEach(drawParticle);

        animationFrame = requestAnimationFrame(
            animateParticles
        );

    }


    // --------------------------------------
    // Start particle system
    // --------------------------------------

    resizeCanvas();

    if (!reducedMotion) {
        animateParticles();
    }


    // --------------------------------------
    // Handle screen resizing
    // --------------------------------------

    window.addEventListener("resize", () => {

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
        }

        resizeCanvas();

        if (!reducedMotion) {
            animateParticles();
        }

    });


    // --------------------------------------
    // Handle motion preference changes
    // --------------------------------------

    reducedMotionQuery.addEventListener?.("change", event => {

        reducedMotion = event.matches;

        if (animationFrame !== null) {
            cancelAnimationFrame(animationFrame);
            animationFrame = null;
        }

        if (reducedMotion) {

            drawStaticParticles();

        } else {

            animateParticles();

        }

    });

}


// ==========================================
// 7. CONSOLE BRANDING
// ==========================================

console.log(
    "%c PUJA ORGANICS ",
    "background: #071b16; color: #d9b56d; padding: 10px; font-size: 16px; font-weight: bold;"
);

console.log(
    "Founder Website | Pendlimarri Jaswanth"
);
