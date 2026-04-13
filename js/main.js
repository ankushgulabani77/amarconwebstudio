/* ===================================================
   Amarcon Web Studio — Main Script
   =================================================== */

// =========================================
// 0. Promo Section Particles
// =========================================
(function initPromoParticles() {
    const canvas = document.getElementById('psCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let W, H, pts = [], raf;

    function resize() {
        W = canvas.width  = canvas.offsetWidth;
        H = canvas.height = canvas.offsetHeight;
    }

    function Pt() {
        this.x  = Math.random() * W;
        this.y  = Math.random() * H;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.r  = Math.random() * 1.4 + 0.3;
        this.a  = Math.random() * 0.5 + 0.15;
    }

    for (let i = 0; i < 60; i++) pts.push(new Pt());

    function draw() {
        ctx.clearRect(0, 0, W, H);
        const MAX = 100;
        pts.forEach(p => {
            p.x += p.vx; p.y += p.vy;
            if (p.x < 0 || p.x > W) p.vx *= -1;
            if (p.y < 0 || p.y > H) p.vy *= -1;
            ctx.save();
            ctx.globalAlpha = p.a;
            ctx.fillStyle = 'rgba(120,160,255,1)';
            ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
        });
        for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
                const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
                const d = Math.sqrt(dx * dx + dy * dy);
                if (d < MAX) {
                    ctx.save();
                    ctx.globalAlpha = (1 - d / MAX) * 0.18;
                    ctx.strokeStyle = 'rgba(65,105,255,1)';
                    ctx.lineWidth = 0.6;
                    ctx.beginPath();
                    ctx.moveTo(pts[i].x, pts[i].y);
                    ctx.lineTo(pts[j].x, pts[j].y);
                    ctx.stroke();
                    ctx.restore();
                }
            }
        }
        raf = requestAnimationFrame(draw);
    }

    window.addEventListener('resize', () => { cancelAnimationFrame(raf); resize(); draw(); });
    resize(); draw();
})();

// =========================================
// 1. Custom Cursor
// =========================================
const cursor      = document.getElementById('cursor');
const cursorFollower = document.getElementById('cursor-follower');

let mouseX = 0, mouseY = 0;
let followerX = 0, followerY = 0;

const isMobile = () => window.innerWidth <= 768;

if (cursor && !isMobile()) {
    window.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top  = mouseY + 'px';
    });

    // Smooth follower
    const animateFollower = () => {
        followerX += (mouseX - followerX) * 0.12;
        followerY += (mouseY - followerY) * 0.12;
        cursorFollower.style.left = followerX + 'px';
        cursorFollower.style.top  = followerY + 'px';
        requestAnimationFrame(animateFollower);
    };
    animateFollower();

    // Hover expand
    document.querySelectorAll('a, button, .service-item, .work-item, .pricing-card, .tag').forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}

// =========================================
// 2. Magnetic Button Effect
// =========================================
document.querySelectorAll('.magnetic').forEach(el => {
    if (isMobile()) return;

    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top  + rect.height / 2;
        const dx = (e.clientX - cx) * 0.25;
        const dy = (e.clientY - cy) * 0.25;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
    });

    el.addEventListener('mouseleave', () => {
        el.style.transform = 'translate(0,0)';
    });
});

// =========================================
// 3. Lenis Smooth Scroll
// =========================================
let lenis;
if (typeof Lenis !== 'undefined') {
    lenis = new Lenis({ lerp: 0.08, smoothWheel: true });
    const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);

    // GSAP ScrollTrigger integration
    if (typeof gsap !== 'undefined') {
        lenis.on('scroll', ScrollTrigger.update);
        gsap.ticker.add((time) => { lenis.raf(time * 1000); });
        gsap.ticker.lagSmoothing(0);
    }
}

// =========================================
// 4. GSAP Setup
// =========================================
if (typeof gsap !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
}

// =========================================
// 5. Header Scroll Effect
// =========================================
const header = document.getElementById('header');
if (header) {
    window.addEventListener('scroll', () => {
        header.classList.toggle('scrolled', window.scrollY > 60);
    }, { passive: true });
}

// =========================================
// 6. Mobile Menu Toggle
// =========================================
const menuBtn    = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');

if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('open');
        const spans = menuBtn.querySelectorAll('span');
        if (mobileMenu.classList.contains('open')) {
            spans[0].style.transform = 'translateY(6.5px) rotate(45deg)';
            spans[1].style.transform = 'translateY(-6.5px) rotate(-45deg)';
        } else {
            spans[0].style.transform = '';
            spans[1].style.transform = '';
        }
    });

    // Close on link click
    mobileMenu.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
            menuBtn.querySelectorAll('span').forEach(s => s.style.transform = '');
        });
    });
}

// =========================================
// 7. Smooth Anchor Scrolls (with Lenis)
// =========================================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
        const target = document.querySelector(anchor.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        if (lenis) {
            lenis.scrollTo(target, { offset: -100, duration: 1.6 });
        } else {
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

// =========================================
// 8. Work Image Follower
// =========================================
const workFollower = document.getElementById('workFollower');
const followerImgEl = document.getElementById('followerImgEl');

if (workFollower && !isMobile()) {
    let fX = 0, fY = 0;
    let targetX = 0, targetY = 0;
    let followerActive = false;

    const animateFollower = () => {
        fX += (targetX - fX) * 0.1;
        fY += (targetY - fY) * 0.1;
        workFollower.style.left = fX + 'px';
        workFollower.style.top  = fY + 'px';
        if (followerActive) requestAnimationFrame(animateFollower);
    };

    document.querySelectorAll('.work-item[data-img]').forEach(item => {
        const imgSrc = item.dataset.img;

        item.addEventListener('mouseenter', () => {
            if (followerImgEl) followerImgEl.src = imgSrc;
            workFollower.classList.add('active');
            followerActive = true;
            animateFollower();
        });

        item.addEventListener('mousemove', (e) => {
            targetX = e.clientX + 30;
            targetY = e.clientY - 110;
        });

        item.addEventListener('mouseleave', () => {
            workFollower.classList.remove('active');
            followerActive = false;
        });
    });
}

// =========================================
// 9. GSAP Scroll Animations
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    if (typeof gsap === 'undefined') return;

    // Section titles
    gsap.utils.toArray('.section-title').forEach(el => {
        gsap.from(el, {
            y: 60, opacity: 0, duration: 1.2, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true }
        });
    });

    gsap.utils.toArray('.label').forEach(el => {
        gsap.from(el, {
            y: 20, opacity: 0, duration: 0.8, ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 90%', once: true }
        });
    });

    // Services
    gsap.utils.toArray('.service-item').forEach((item, i) => {
        gsap.from(item, {
            x: -40, opacity: 0, duration: 0.9, ease: 'expo.out',
            delay: i * 0.08,
            scrollTrigger: { trigger: item, start: 'top 92%', once: true }
        });
    });

    // Work items
    gsap.utils.toArray('.work-item').forEach((item, i) => {
        gsap.from(item, {
            y: 30, opacity: 0, duration: 0.8, ease: 'expo.out',
            delay: i * 0.1,
            scrollTrigger: { trigger: item, start: 'top 92%', once: true }
        });
    });

    // Pricing cards
    gsap.utils.toArray('.pricing-card').forEach((card, i) => {
        gsap.from(card, {
            y: 50, opacity: 0, duration: 0.9, ease: 'expo.out',
            delay: i * 0.12,
            scrollTrigger: { trigger: card, start: 'top 90%', once: true }
        });
    });

    // About section
    gsap.from('.founder-quote', {
        y: 30, opacity: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: '.founder-quote', start: 'top 88%', once: true }
    });

    gsap.utils.toArray('.tag').forEach((tag, i) => {
        gsap.from(tag, {
            scale: 0.8, opacity: 0, duration: 0.5, ease: 'back.out(2)',
            delay: i * 0.06,
            scrollTrigger: { trigger: tag, start: 'top 92%', once: true }
        });
    });

    // Contact
    gsap.from('.contact-left', {
        x: -50, opacity: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: '.contact-wrapper', start: 'top 85%', once: true }
    });

    gsap.from('.contact-right', {
        x: 50, opacity: 0, duration: 1, ease: 'expo.out',
        scrollTrigger: { trigger: '.contact-wrapper', start: 'top 85%', once: true }
    });
});

// =========================================
// 10. Mobile Bottom Nav Active State
// =========================================
const bnItems = document.querySelectorAll('.bn-item');
const sections = document.querySelectorAll('section[id]');

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const id = entry.target.id;
            bnItems.forEach(item => {
                item.classList.remove('active');
                if (item.getAttribute('href') === `#${id}`) {
                    item.classList.add('active');
                }
            });
        }
    });
}, { threshold: 0.4 });

sections.forEach(s => observer.observe(s));

// =========================================
// 11. Contact Form → WhatsApp
// =========================================
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name     = document.getElementById('cName')?.value     || '';
        const business = document.getElementById('cBusiness')?.value || '';
        const phone    = document.getElementById('cPhone')?.value    || '';
        const message  = document.getElementById('cMessage')?.value  || '';

        const text = `Hi Ankush! 👋\n\nI found your website and I'm interested in getting a website built.\n\n*Name:* ${name}\n*Business:* ${business || 'N/A'}\n*My Phone:* ${phone}\n\n*Message:*\n${message || 'Please contact me for more details.'}`;

        window.open(`https://wa.me/919035045077?text=${encodeURIComponent(text)}`, '_blank');
    });
}

// =========================================
// 12. 3D Black Dots Grain Effect (Hero)
// =========================================
(function initHeroDots() {
    const canvas = document.getElementById('heroDotsCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let W, H, particles = [];
    const count = window.innerWidth < 768 ? 250 : 600;
    const focalLength = 500;
    let rotationY = 0;
    let rotationX = 0;
    let targetRotationY = 0;
    let targetRotationX = 0;

    function resize() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
    }

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = (Math.random() - 0.5) * 3000;
            this.y = (Math.random() - 0.5) * 3000;
            this.z = (Math.random() - 0.5) * 3000;
            this.baseSize = Math.random() * 1.5 + 0.3;
            this.alpha = Math.random() * 0.3 + 0.05;
        }

        project(rx, ry) {
            // Rotate around Y
            let x1 = this.x * Math.cos(ry) - this.z * Math.sin(ry);
            let z1 = this.x * Math.sin(ry) + this.z * Math.cos(ry);
            
            // Rotate around X
            let y1 = this.y * Math.cos(rx) - z1 * Math.sin(rx);
            let z2 = this.y * Math.sin(rx) + z1 * Math.cos(rx);

            // Project to 2D
            let scale = focalLength / (focalLength + z2 + 1000);
            let x2d = x1 * scale + W / 2;
            let y2d = y1 * scale + H / 2;
            let finalSize = this.baseSize * scale * 3;

            if (z2 + 1000 > 0) {
                ctx.beginPath();
                ctx.arc(x2d, y2d, finalSize, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(0, 0, 0, ${this.alpha * (scale * 2)})`;
                ctx.fill();
            }
        }
    }

    function init() {
        particles = [];
        for (let i = 0; i < count; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, W, H);
        
        // Inertia transition
        rotationY += (targetRotationY - rotationY) * 0.05;
        rotationX += (targetRotationX - rotationX) * 0.05;

        // Subtle auto-drift
        targetRotationY += 0.0004;

        particles.forEach(p => p.project(rotationX, rotationY));
        requestAnimationFrame(animate);
    }

    window.addEventListener('mousemove', (e) => {
        targetRotationY = (e.clientX / W - 0.5) * 0.4;
        targetRotationX = (e.clientY / H - 0.5) * -0.4;
    });

    window.addEventListener('resize', () => { resize(); init(); });
    
    resize();
    init();
    animate();
})();

// =========================================
// 13. Hero Video Stack Rotation & Speed
// =========================================
(function initVideoStack() {
    const cards = document.querySelectorAll('.hero-video-stack .video-card');
    if (!cards.length) return;

    // Slow down videos
    cards.forEach(card => {
        const video = card.querySelector('video');
        if (video) {
            video.playbackRate = 0.65; // slow down to 65% speed
        }
    });

    // Keep changing the cards visible order
    const classNames = ['card-1', 'card-2', 'card-3'];
    let currentClasses = [...classNames];

    setInterval(() => {
        // take the last class and move it to the front
        currentClasses.unshift(currentClasses.pop());
        
        cards.forEach((card, index) => {
            card.classList.remove(...classNames);
            card.classList.add(currentClasses[index]);
        });
    }, 3500); // changes every 3.5 seconds
})();

