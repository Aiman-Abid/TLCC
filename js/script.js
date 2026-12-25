/* =====================================================
   THE LAHORE CITY COLLEGE ZAFARWAL
   OPTIMIZED WEBSITE JAVASCRIPT
===================================================== */

/* ================= HELPERS ================= */

const mobileMedia = window.matchMedia("(max-width: 992px)");

const isMobile = () => mobileMedia.matches;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

function scrollBehavior() {
    return reducedMotion.matches ? "auto" : "smooth";
}

function getSamePageHash(href) {

    if (!href) return null;

    if (href.startsWith("#")) {
        return href.length > 1 ? href : null;
    }

    try {

        const url = new URL(href, window.location.href);

        const normalize = path =>
            path.replace(/index\.html$/, "");

        if (
            url.origin === window.location.origin &&
            normalize(url.pathname) ===
            normalize(window.location.pathname) &&
            url.hash
        ) {
            return url.hash;
        }

    } catch (error) {
        return null;
    }

    return null;
}


/* ================= MOBILE MENU ================= */

const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-links");

function closeMobileMenu() {

    if (navMenu) {

        navMenu.classList.remove("show");

        navMenu.querySelectorAll("li.open").forEach(li => {

            li.classList.remove("open");

            const link = li.querySelector(":scope > a");

            if (link) {
                link.setAttribute("aria-expanded", "false");
            }

        });

    }

    if (menuToggle) {

        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");

    }

}

if (menuToggle && navMenu) {

    menuToggle.setAttribute("aria-expanded", "false");

    if (navMenu.id) {
        menuToggle.setAttribute("aria-controls", navMenu.id);
    }

    menuToggle.addEventListener("click", () => {

        const isOpen = navMenu.classList.toggle("show");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        if (!isOpen) {
            closeMobileMenu();
        }

    });

}

mobileMedia.addEventListener("change", closeMobileMenu);


/* ================= GALLERY ELEMENTS ================= */

const categoryPage = document.getElementById("categoryPage");

const imageDetail = document.getElementById("imageDetail");

const categoryGrid = document.getElementById("categoryGrid");

const newsEvents = document.querySelector(".news-events");

let lastOpenedImageIndex = 0;

let lastOpenedCategory = "";

let galleryTrigger = null;


/* ================= NAVIGATION LINKS ================= */

const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach(link => {

    const parent = link.parentElement;
    const submenu = link.nextElementSibling;

    if (
        submenu &&
        submenu.tagName === "UL" &&
        (
            parent.classList.contains("dropdown") ||
            parent.classList.contains("has-submenu")
        )
    ) {
        link.setAttribute("aria-expanded", "false");
    }

    link.addEventListener("click", function (e) {

        const li = this.parentElement;
        const next = this.nextElementSibling;

        const hasSubMenu =
            next &&
            next.tagName === "UL" &&
            (
                li.classList.contains("dropdown") ||
                li.classList.contains("has-submenu")
            );

        if (isMobile() && hasSubMenu) {

            e.preventDefault();

            const wasOpen = li.classList.contains("open");

            li.parentElement
                .querySelectorAll(":scope > li.open")
                .forEach(item => {

                    item.classList.remove("open");

                    item.querySelectorAll("li.open")
                        .forEach(child => {
                            child.classList.remove("open");
                        });

                    item.querySelectorAll(
                        '[aria-expanded="true"]'
                    ).forEach(child => {
                        child.setAttribute(
                            "aria-expanded",
                            "false"
                        );
                    });

                    const itemLink =
                        item.querySelector(":scope > a");

                    if (itemLink) {
                        itemLink.setAttribute(
                            "aria-expanded",
                            "false"
                        );
                    }

                });

            if (!wasOpen) {

                li.classList.add("open");

                this.setAttribute(
                    "aria-expanded",
                    "true"
                );

            }

            return;

        }

        const categoryName = this.dataset.category;

        if (
            categoryName &&
            typeof newsData !== "undefined" &&
            newsData[categoryName] &&
            categoryPage
        ) {

            e.preventDefault();

            const trigger = this;

            closeMobileMenu();

            openCategory(categoryName, trigger);

            return;

        }

        const hash = getSamePageHash(
            this.getAttribute("href")
        );

        if (hash) {

            if (
                hash === "#news-events" &&
                categoryPage &&
                categoryPage.classList.contains("active")
            ) {

                e.preventDefault();

                closeMobileMenu();

                backToNews();

                return;

            }

            let targetId;

            try {
                targetId = decodeURIComponent(
                    hash.substring(1)
                );
            } catch (error) {
                targetId = hash.substring(1);
            }

            const target = document.getElementById(targetId);

            if (target) {

                e.preventDefault();

                closeMobileMenu();

                target.scrollIntoView({
                    behavior: scrollBehavior(),
                    block: "start"
                });

                return;

            }

        }

        closeMobileMenu();

    });

});


/* ================= CLOSE MENU OUTSIDE ================= */

document.addEventListener("click", e => {

    if (!menuToggle || !navMenu) return;

    if (!navMenu.classList.contains("show")) return;

    if (
        !navMenu.contains(e.target) &&
        !menuToggle.contains(e.target)
    ) {
        closeMobileMenu();
    }

});


/* ================= SCROLL OPTIMIZATION ================= */

const sectionToNav = {
    "welcome-slide": "about",
    "categoryPage": "news-events"
};

const topLevelNavLinks = document.querySelectorAll(
    ".nav-links > li > a"
);

const pageSections = Array.from(
    document.querySelectorAll("section[id]")
);

const backToTop =
    document.getElementById("backToTop") ||
    document.querySelector(".back-to-top");

const header = document.querySelector(".header");

const navTargets = Array.from(topLevelNavLinks).map(link => ({
    link,
    hash: getSamePageHash(link.getAttribute("href"))
}));

let scrollPending = false;

let previousSection = null;

let sectionPositions = [];

let sectionCacheDirty = true;

let headerHeight = 150;


function refreshSectionPositions() {

    headerHeight = header ? header.offsetHeight : 150;

    const scrollY = window.scrollY;

    sectionPositions = pageSections
        .map(section => {

            const rect = section.getBoundingClientRect();

            return {
                id: section.id,
                top: rect.top + scrollY,
                bottom: rect.bottom + scrollY,
                height: rect.height
            };

        })
        .filter(section => section.height > 0);

    sectionCacheDirty = false;

}


function updateActiveNavigation() {

    if (!pageSections.length) return;

    if (sectionCacheDirty) {
        refreshSectionPositions();
    }

    const scrollPosition =
        window.scrollY + headerHeight + 20;

    let currentSection = "";

    for (const section of sectionPositions) {

        if (
            scrollPosition >= section.top &&
            scrollPosition < section.bottom
        ) {
            currentSection = section.id;
        }

    }

    currentSection =
        sectionToNav[currentSection] || currentSection;

    if (currentSection === previousSection) return;

    previousSection = currentSection;

    navTargets.forEach(({ link, hash }) => {

        if (!hash) return;

        const active =
            Boolean(currentSection) &&
            hash === "#" + currentSection;

        link.classList.toggle("active", active);

        if (active) {

            link.setAttribute(
                "aria-current",
                "location"
            );

        } else if (
            link.getAttribute("aria-current") === "location"
        ) {

            link.removeAttribute("aria-current");

        }

    });

}


function handleScroll() {

    if (scrollPending) return;

    scrollPending = true;

    requestAnimationFrame(() => {

        updateActiveNavigation();

        if (backToTop) {

            backToTop.classList.toggle(
                "show",
                window.scrollY > 400
            );

        }

        scrollPending = false;

    });

}


function invalidateSectionCache() {

    sectionCacheDirty = true;

    handleScroll();

}


window.addEventListener(
    "scroll",
    handleScroll,
    { passive: true }
);

window.addEventListener(
    "load",
    invalidateSectionCache
);

window.addEventListener(
    "resize",
    invalidateSectionCache,
    { passive: true }
);


if ("ResizeObserver" in window) {

    const sectionObserver = new ResizeObserver(() => {
        invalidateSectionCache();
    });

    pageSections.forEach(section => {
        sectionObserver.observe(section);
    });

    if (header) {
        sectionObserver.observe(header);
    }

    if (document.body) {
        sectionObserver.observe(document.body);
    }

}


document.addEventListener("load", event => {

    if (event.target instanceof HTMLImageElement) {
        invalidateSectionCache();
    }

}, true);


if (document.fonts && document.fonts.ready) {

    document.fonts.ready.then(invalidateSectionCache);

}

handleScroll();


/* ================= BACK TO TOP ================= */

if (backToTop) {

    backToTop.setAttribute(
        "aria-label",
        "Back to top"
    );

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: scrollBehavior()
        });

    });

}


/* ================= CONTACT & NEWSLETTER ================= */

function setupForm(form, successMessage) {

    if (!form) return;

    let submitting = false;

    form.addEventListener("submit", async e => {

        e.preventDefault();

        if (submitting) return;

        const accessKey = form.querySelector(
            '[name="access_key"]'
        );

        if (
            !accessKey ||
            !accessKey.value.trim() ||
            accessKey.value.includes("YOUR_ACCESS_KEY")
        ) {

            alert(
                "Online submission is currently unavailable. " +
                "Please contact the college directly."
            );

            return;

        }

        const button = form.querySelector(
            'button[type="submit"]'
        );

        const formData = new FormData(form);

        const controller = new AbortController();

        const timeout = setTimeout(() => {
            controller.abort();
        }, 20000);

        submitting = true;

        form.setAttribute("aria-busy", "true");

        if (button) {

            button.disabled = true;

            button.setAttribute("aria-busy", "true");

        }

        try {

            const response = await fetch(form.action, {

                method: "POST",

                body: formData,

                headers: {
                    Accept: "application/json"
                },

                signal: controller.signal

            });

            const result = await response.json();

            if (response.ok && result.success) {

                alert(successMessage);

                form.reset();

            } else {

                alert(
                    "Submission failed. Please try again."
                );

            }

        } catch (error) {

            if (error.name === "AbortError") {

                alert(
                    "The request timed out. Please try again."
                );

            } else {

                alert(
                    "Network error. Please try again later."
                );

            }

        } finally {

            clearTimeout(timeout);

            submitting = false;

            form.removeAttribute("aria-busy");

            if (button) {

                button.disabled = false;

                button.removeAttribute("aria-busy");

            }

        }

    });

}


setupForm(

    document.getElementById("contactForm"),

    "Thank you! Your message has been submitted successfully."

);


setupForm(

    document.getElementById("newsletterForm"),

    "Thank you for subscribing to our newsletter!"

);


/* ================= CURRENT YEAR ================= */

const yearElement = document.getElementById("year");

if (yearElement) {

    yearElement.textContent = new Date().getFullYear();

}


/* =====================================================
   OPTIMIZED HERO SLIDER
===================================================== */

const heroSlides = document.querySelectorAll(".hero-slide");

const slideInfos = document.querySelectorAll(".slide-info");

const sideCards = document.querySelectorAll(".side-card");

const heroDots = document.querySelectorAll(".hero-dots .dot");

const heroSection = document.querySelector(".hero");

const HERO_INTERVAL = 5000;

let currentSlide = 0;

let heroTimer = null;

let heroVisible = true;

let heroFocused = false;

let heroHovered = false;


/* ================= SHOW HERO SLIDE ================= */

function showHeroSlide(index) {

    if (!heroSlides.length) return;

    index =
        (
            (index % heroSlides.length) +
            heroSlides.length
        ) % heroSlides.length;

    currentSlide = index;

    [heroSlides, slideInfos, sideCards, heroDots]
        .forEach(list => {

            list.forEach((item, i) => {

                item.classList.toggle(
                    "active",
                    i === index
                );

            });

        });

    slideInfos.forEach((item, i) => {

        const active = i === index;

        item.setAttribute(
            "aria-hidden",
            String(!active)
        );

        item.inert = !active;

    });

    heroDots.forEach((dot, i) => {

        dot.setAttribute(
            "aria-pressed",
            String(i === index)
        );

    });

    sideCards.forEach((card, i) => {

        card.setAttribute(
            "aria-pressed",
            String(i === index)
        );

    });

}


function nextHeroSlide() {

    showHeroSlide(currentSlide + 1);

}


function stopHeroSlider() {

    if (heroTimer !== null) {

        clearInterval(heroTimer);

        heroTimer = null;

    }

}


function startHeroSlider() {

    stopHeroSlider();

    if (
        heroSlides.length < 2 ||
        document.hidden ||
        !heroVisible ||
        heroFocused ||
        heroHovered ||
        reducedMotion.matches
    ) return;

    heroTimer = setInterval(
        nextHeroSlide,
        HERO_INTERVAL
    );

}


/* ================= HERO CONTROLS ================= */

function setupHeroControl(element, index) {

    const isButton = element.tagName === "BUTTON";

    if (!isButton) {

        element.setAttribute("role", "button");

        element.setAttribute("tabindex", "0");

    }

    element.setAttribute(
        "aria-label",
        "Show slide " + (index + 1)
    );

    element.setAttribute(
        "aria-pressed",
        String(index === currentSlide)
    );

    function activate() {

        showHeroSlide(index);

        startHeroSlider();

    }

    element.addEventListener("click", activate);

    if (!isButton) {

        element.addEventListener("keydown", e => {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                activate();

            }

        });

    }

}


sideCards.forEach(setupHeroControl);

heroDots.forEach(setupHeroControl);


if (heroSection) {

    heroSection.addEventListener("mouseenter", () => {

        heroHovered = true;

        stopHeroSlider();

    });

    heroSection.addEventListener("mouseleave", () => {

        heroHovered = false;

        startHeroSlider();

    });

    heroSection.addEventListener("focusin", () => {

        heroFocused = true;

        stopHeroSlider();

    });

    heroSection.addEventListener("focusout", e => {

        if (!heroSection.contains(e.relatedTarget)) {

            heroFocused = false;

            startHeroSlider();

        }

    });

}


/* ================= HERO VISIBILITY ================= */

if (heroSection && "IntersectionObserver" in window) {

    heroVisible = false;

    const heroObserver = new IntersectionObserver(

        entries => {

            heroVisible = entries[0].isIntersecting;

            startHeroSlider();

        },

        { threshold: 0.1 }

    );

    heroObserver.observe(heroSection);

}


if (heroSlides.length) {

    showHeroSlide(0);

    startHeroSlider();

}


document.addEventListener(
    "visibilitychange",
    startHeroSlider
);


reducedMotion.addEventListener(
    "change",
    startHeroSlider
);


/* =====================================================
   IMAGE PATH FIX
===================================================== */

function fixImagePath(path) {

    if (typeof path !== "string" || !path.trim()) {
        return "";
    }

    path = path.trim();

    if (/^(https?:|data:|blob:|\/)/i.test(path)) {
        return path;
    }

    if (path.startsWith("res/imgfacility")) {

        return path.replace(
            "res/imgfacility",
            "res/img/facility"
        );

    }

    return path.startsWith("res/")
        ? path
        : "res/img/" + path;

}


/* ================= NORMALIZE NEWS DATA ================= */

if (
    typeof newsData !== "undefined" &&
    newsData &&
    typeof newsData === "object"
) {

    if (!newsData.labs && newsData.environment) {

        newsData.labs = newsData.environment;

    }

    Object.values(newsData).forEach(category => {

        if (
            !category ||
            !Array.isArray(category.images)
        ) return;

        category.images.forEach(item => {

            if (!item || typeof item !== "object") return;

            item.image = fixImagePath(item.image);

            if (item.detailImage) {

                item.detailImage = fixImagePath(
                    item.detailImage
                );

            }

            if (Array.isArray(item.images)) {

                item.images = item.images.map(fixImagePath);

            }

        });

    });

}


/* ================= GALLERY HELPERS ================= */

function setText(id, value) {

    const element = document.getElementById(id);

    if (element) {

        element.textContent = value ?? "";

    }

}


/* =====================================================
   OPEN CATEGORY
===================================================== */

function openCategory(
    categoryName,
    trigger = document.activeElement
) {

    if (
        typeof newsData === "undefined" ||
        !categoryPage ||
        !categoryGrid
    ) return;

    const data = newsData[categoryName];

    if (!data || !Array.isArray(data.images)) return;

    galleryTrigger = trigger;

    lastOpenedCategory = categoryName;

    lastOpenedImageIndex = 0;

    if (newsEvents) {

        newsEvents.style.display = "none";

    }

    categoryPage.classList.add("active");

    setText("categoryTag", data.tag);

    setText("categoryTitle", data.title);

    setText("categoryDescription", data.description);

    if (imageDetail) {

        imageDetail.classList.remove("active");

    }

    categoryGrid.replaceChildren();

    categoryGrid.style.display = "flex";

    const fragment = document.createDocumentFragment();

    data.images.forEach((item, index) => {

        if (!item || typeof item !== "object") return;

        const card = document.createElement("div");

        card.className = "category-card";

        card.id = "category-card-" + index;

        const imageWrap = document.createElement("div");

        imageWrap.className = "category-image";

        const img = document.createElement("img");

        img.alt = item.title || "College gallery";

        img.loading = "lazy";

        img.decoding = "async";

        if (item.image) {

            img.src = item.image;

        }

        imageWrap.appendChild(img);

        const content = document.createElement("div");

        content.className = "category-card-content";

        const title = document.createElement("h3");

        title.textContent = item.title || "";

        const desc = document.createElement("p");

        desc.textContent = item.description || "";

        const button = document.createElement("button");

        button.type = "button";

        button.className = "view-more-btn";

        button.textContent = "View Details →";

        button.dataset.index = index;

        button.setAttribute(

            "aria-label",

            "View details: " + (item.title || "College gallery")

        );

        content.append(title, desc, button);

        card.append(imageWrap, content);

        fragment.appendChild(card);

    });

    categoryGrid.appendChild(fragment);

    invalidateSectionCache();

    categoryPage.scrollIntoView({

        behavior: scrollBehavior(),

        block: "start"

    });

    const backButton = document.getElementById(
        "backToNewsBtn"
    );

    if (backButton) {

        backButton.focus({ preventScroll: true });

    }

}


/* ================= GALLERY EVENT DELEGATION ================= */

if (categoryGrid) {

    categoryGrid.addEventListener("click", e => {

        if (!(e.target instanceof Element)) return;

        const button = e.target.closest(".view-more-btn");

        if (
            !button ||
            !categoryGrid.contains(button)
        ) return;

        const index = Number(button.dataset.index);

        if (!Number.isInteger(index) || index < 0) return;

        openImageDetail(
            lastOpenedCategory,
            index
        );

    });

}


/* =====================================================
   OPEN IMAGE DETAIL
===================================================== */

function openImageDetail(categoryName, imageIndex) {

    if (
        typeof newsData === "undefined" ||
        !imageDetail
    ) return;

    const data = newsData[categoryName];

    if (!data || !Array.isArray(data.images)) return;

    const item = data.images[imageIndex];

    if (!item) return;

    lastOpenedImageIndex = imageIndex;

    lastOpenedCategory = categoryName;

    if (categoryGrid) {

        categoryGrid.style.display = "none";

    }

    imageDetail.dataset.category = categoryName;

    imageDetail.dataset.imageIndex = String(imageIndex);

    const detailImage = document.getElementById("detailImage");

    if (detailImage) {

        detailImage.onerror = function () {

            this.onerror = null;

            if (
                item.detailImage &&
                item.image &&
                item.detailImage !== item.image
            ) {

                this.src = item.image;

            }

        };

        detailImage.decoding = "async";

        detailImage.loading = "eager";

        detailImage.alt = item.title || "College gallery";

        const imageSource = item.detailImage || item.image;

        if (imageSource) {

            detailImage.src = imageSource;

        } else {

            detailImage.removeAttribute("src");

        }

    }

    setText("detailTag", data.tag);

    setText("detailTitle", item.title);

    setText("detailDescription", item.description);

    setText("detailInfo", item.info);

    imageDetail.classList.add("active");

    imageDetail.dispatchEvent(

        new CustomEvent("gallerydetailchange")

    );

    invalidateSectionCache();

    imageDetail.scrollIntoView({

        behavior: scrollBehavior(),

        block: "start"

    });

    const backButton = document.getElementById(
        "backToImagesBtn"
    );

    if (backButton) {

        backButton.focus({ preventScroll: true });

    }

}


/* ================= BACK TO IMAGES ================= */

function backToImages() {

    if (imageDetail) {

        imageDetail.classList.remove("active");

    }

    if (categoryGrid) {

        categoryGrid.style.display = "flex";

    }

    invalidateSectionCache();

    const targetCard = document.getElementById(

        "category-card-" + lastOpenedImageIndex

    );

    if (targetCard) {

        requestAnimationFrame(() => {

            targetCard.scrollIntoView({

                behavior: scrollBehavior(),

                block: "center"

            });

            const button = targetCard.querySelector("button");

            if (button) {

                button.focus({ preventScroll: true });

            }

        });

    }

}


/* ================= BACK TO NEWS ================= */

function backToNews() {

    if (categoryPage) {

        categoryPage.classList.remove("active");

    }

    if (imageDetail) {

        imageDetail.classList.remove("active");

    }

    if (newsEvents) {

        newsEvents.style.display = "";

    }

    lastOpenedImageIndex = 0;

    lastOpenedCategory = "";

    invalidateSectionCache();

    if (newsEvents) {

        newsEvents.scrollIntoView({

            behavior: scrollBehavior(),

            block: "start"

        });

    }

    if (
        galleryTrigger &&
        galleryTrigger.isConnected &&
        galleryTrigger.getClientRects().length
    ) {

        galleryTrigger.focus({ preventScroll: true });

    } else if (
        menuToggle &&
        menuToggle.getClientRects().length
    ) {

        menuToggle.focus({ preventScroll: true });

    }

}


/* =====================================================
   OPTIMIZED LEADERSHIP SLIDER
===================================================== */

const leadershipTrack = document.querySelector(
    ".leadership-track"
);

if (leadershipTrack) {

    const originalCards = Array.from(

        leadershipTrack.querySelectorAll(".faculty-card")

    );

    const slider = leadershipTrack.parentElement;

    const fragment = document.createDocumentFragment();

    const clonedCards = [];

    if (originalCards.length > 1) {

        originalCards.forEach(card => {

            const clone = card.cloneNode(true);

            clone.setAttribute("aria-hidden", "true");

            clone.inert = true;

            clone.querySelectorAll(

                "a, button, input, select, textarea, [tabindex]"

            ).forEach(element => {

                element.setAttribute("tabindex", "-1");

            });

            clone.querySelectorAll("[id]").forEach(element => {

                element.removeAttribute("id");

            });

            clone.querySelectorAll("img").forEach(img => {

                img.loading = "lazy";

                img.decoding = "async";

                img.removeAttribute("fetchpriority");

            });

            clone.removeAttribute("id");

            clonedCards.push(clone);

            fragment.appendChild(clone);

        });

        leadershipTrack.appendChild(fragment);

    }

    let leadershipIndex = 0;

    let leadershipTimer = null;

    let resetTimer = null;

    let leadershipVisible = true;

    let leadershipHovered = false;

    let leadershipFocused = false;

    let cardWidth = 0;


    function calculateCardWidth() {

        const card = originalCards[0];

        if (!card) return;

        const gap = parseFloat(

            getComputedStyle(leadershipTrack).gap

        ) || 0;

        cardWidth =
            card.getBoundingClientRect().width + gap;

    }


    function resetLeadership() {

        clearTimeout(resetTimer);

        leadershipIndex = 0;

        leadershipTrack.style.transition = "none";

        leadershipTrack.style.transform = "translateX(0)";

    }


    function moveLeadership() {

        if (
            !cardWidth ||
            originalCards.length < 2
        ) return;

        leadershipIndex++;

        leadershipTrack.style.transition =
            "transform 0.8s ease-in-out";

        leadershipTrack.style.transform =
            `translateX(-${leadershipIndex * cardWidth}px)`;

        if (leadershipIndex >= originalCards.length) {

            clearTimeout(resetTimer);

            resetTimer = setTimeout(
                resetLeadership,
                800
            );

        }

    }


    function stopLeadershipSlider() {

        clearInterval(leadershipTimer);

        leadershipTimer = null;

    }


    function startLeadershipSlider() {

        stopLeadershipSlider();

        if (
            document.hidden ||
            !leadershipVisible ||
            leadershipHovered ||
            leadershipFocused ||
            reducedMotion.matches ||
            originalCards.length < 2
        ) return;

        leadershipTimer = setInterval(
            moveLeadership,
            3000
        );

    }


    function resizeLeadership() {

        clearTimeout(resetTimer);

        calculateCardWidth();

        resetLeadership();

    }


    function updateLeadershipMotion() {

        stopLeadershipSlider();

        resetLeadership();

        clonedCards.forEach(card => {

            card.hidden = reducedMotion.matches;

            card.style.display =
                reducedMotion.matches ? "none" : "";

        });

        if (slider) {

            slider.style.overflowX =
                reducedMotion.matches ? "auto" : "";

        }

        leadershipTrack.style.willChange =
            reducedMotion.matches ? "auto" : "";

        calculateCardWidth();

        startLeadershipSlider();

    }


    calculateCardWidth();


    if ("ResizeObserver" in window && originalCards[0]) {

        const resizeObserver = new ResizeObserver(
            resizeLeadership
        );

        resizeObserver.observe(originalCards[0]);

    } else {

        window.addEventListener(

            "resize",

            resizeLeadership,

            { passive: true }

        );

    }


    if ("IntersectionObserver" in window && slider) {

        leadershipVisible = false;

        const observer = new IntersectionObserver(

            entries => {

                leadershipVisible =
                    entries[0].isIntersecting;

                leadershipTrack.style.willChange =
                    leadershipVisible && !reducedMotion.matches
                        ? "transform"
                        : "auto";

                startLeadershipSlider();

            },

            { threshold: 0.1 }

        );

        observer.observe(slider);

    }


    if (slider) {

        slider.addEventListener("mouseenter", () => {

            leadershipHovered = true;

            stopLeadershipSlider();

        });

        slider.addEventListener("mouseleave", () => {

            leadershipHovered = false;

            startLeadershipSlider();

        });

        slider.addEventListener("focusin", e => {

            leadershipFocused = true;

            stopLeadershipSlider();

            const focusedCard = e.target.closest(".faculty-card");

            const index = originalCards.indexOf(focusedCard);

            if (
                index >= 0 &&
                cardWidth &&
                !reducedMotion.matches
            ) {

                clearTimeout(resetTimer);

                leadershipIndex = index;

                leadershipTrack.style.transition = "none";

                leadershipTrack.style.transform =
                    `translateX(-${index * cardWidth}px)`;

                slider.scrollLeft = 0;

            }

        });

        slider.addEventListener("focusout", e => {

            if (!slider.contains(e.relatedTarget)) {

                leadershipFocused = false;

                startLeadershipSlider();

            }

        });

    }


    document.addEventListener(

        "visibilitychange",

        startLeadershipSlider

    );


    reducedMotion.addEventListener(

        "change",

        updateLeadershipMotion

    );


    updateLeadershipMotion();

}


/* =====================================================
   GALLERY EVENT LISTENERS
===================================================== */

document.querySelectorAll(".gallery-item").forEach(item => {

    const isButton = item.tagName === "BUTTON";

    if (!isButton) {

        item.setAttribute("role", "button");

        item.setAttribute("tabindex", "0");

    }

    const heading = item.querySelector("h3");

    if (heading) {

        item.setAttribute(
            "aria-label",
            "View " + heading.textContent.trim()
        );

    }

    function activate() {

        const categoryName = item.dataset.category;

        if (categoryName) {

            openCategory(categoryName, item);

        }

    }

    item.addEventListener("click", activate);

    if (!isButton) {

        item.addEventListener("keydown", e => {

            if (e.key === "Enter" || e.key === " ") {

                e.preventDefault();

                activate();

            }

        });

    }

});


const backToNewsBtn = document.getElementById(
    "backToNewsBtn"
);

if (backToNewsBtn) {

    backToNewsBtn.addEventListener(
        "click",
        backToNews
    );

}


const backToImagesBtn = document.getElementById(
    "backToImagesBtn"
);

if (backToImagesBtn) {

    backToImagesBtn.addEventListener(
        "click",
        backToImages
    );

}


/* =====================================================
   OFFSCREEN ANIMATION OPTIMIZATION
===================================================== */

const animatedSections = document.querySelectorAll(

    ".stats-container, .ticker-wrapper"

);

const animationVisibility = new Map();

const animationElements = new Map();

animatedSections.forEach(section => {

    animationElements.set(

        section,

        section.querySelectorAll(
            ".stats-grid, .ticker-track, .pulse-orange"
        )

    );

});


function updateSectionAnimations() {

    animatedSections.forEach(section => {

        const visible =
            animationVisibility.get(section) !== false;

        const paused =
            document.hidden ||
            !visible ||
            reducedMotion.matches ||
            section.matches(":hover") ||
            section.contains(document.activeElement);

        const elements = animationElements.get(section);

        if (!elements) return;

        elements.forEach(element => {

            element.style.animationPlayState =
                paused ? "paused" : "running";

            if (element.matches(".stats-grid")) {

                element.style.willChange =
                    paused ? "auto" : "transform";

            }

        });

    });

}


if ("IntersectionObserver" in window) {

    const animationObserver = new IntersectionObserver(

        entries => {

            entries.forEach(entry => {

                animationVisibility.set(

                    entry.target,

                    entry.isIntersecting

                );

            });

            updateSectionAnimations();

        },

        { threshold: 0.01 }

    );

    animatedSections.forEach(section => {

        animationVisibility.set(section, false);

        animationObserver.observe(section);

    });

}


animatedSections.forEach(section => {

    section.addEventListener(

        "mouseenter",

        updateSectionAnimations

    );

    section.addEventListener(

        "mouseleave",

        updateSectionAnimations

    );

    section.addEventListener(

        "focusin",

        updateSectionAnimations

    );

    section.addEventListener("focusout", () => {

        requestAnimationFrame(updateSectionAnimations);

    });

});


document.addEventListener(

    "visibilitychange",

    updateSectionAnimations

);


reducedMotion.addEventListener(

    "change",

    updateSectionAnimations

);


updateSectionAnimations();


/* =====================================================
   ESCAPE KEY ACCESSIBILITY
===================================================== */

document.addEventListener("keydown", e => {

    if (e.key !== "Escape") return;

    if (
        navMenu &&
        navMenu.classList.contains("show")
    ) {

        closeMobileMenu();

        if (menuToggle) {

            menuToggle.focus();

        }

        return;

    }

    if (
        imageDetail &&
        imageDetail.classList.contains("active")
    ) {

        backToImages();

        return;

    }

    if (
        categoryPage &&
        categoryPage.classList.contains("active")
    ) {

        backToNews();

    }

});


/* =====================================================
   PREVENT IMAGE DRAGGING
===================================================== */

document.addEventListener("dragstart", e => {

    if (
        e.target &&
        e.target.tagName === "IMG"
    ) {

        e.preventDefault();

    }

});


/* =====================================================
   END OF OPTIMIZED JAVASCRIPT
   THE LAHORE CITY COLLEGE ZAFARWAL
===================================================== */
