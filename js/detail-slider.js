/* =====================================================
   THE LAHORE CITY COLLEGE ZAFARWAL
   OPTIMIZED DETAIL PAGE IMAGE SLIDER
===================================================== */

(function () {

    "use strict";

    const detail = document.getElementById("imageDetail");

    if (!detail) return;

    const motion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


    /* =================================================
       SLIDER CSS
    ================================================= */

    const css = `

.detail-slider {
    width: 100%;
    max-width: 1100px;
    margin: 45px auto 0;
    box-sizing: border-box;
}

.detail-slider h3 {
    font-size: 26px;
    color: #252b48;
    margin: 0 0 22px;
    text-align: center;
}

.ds-stage {
    --gap: 22px;
    --n: 1;
    position: relative;
    width: 100%;
    height: 300px;
    padding: 14px 0;
    box-sizing: border-box;
}

.ds-card {
    --slot: 0;
    --s: 1;
    position: absolute;
    top: 14px;
    left: 0;

    width: calc(
        (100% - (var(--n) - 1) * var(--gap)) / var(--n)
    );

    height: calc(100% - 28px);

    border-radius: 14px;
    overflow: hidden;
    background: #eeeeee;

    box-shadow: 0 8px 25px rgba(0,0,0,0.12);

    transform:
        translateX(calc(var(--slot) * (100% + var(--gap))))
        scale(var(--s));

    transition:
        transform 0.9s cubic-bezier(.65,.05,.36,1),
        opacity 0.45s ease;
}

.ds-card.is-mid {
    box-shadow: 0 16px 38px rgba(0,0,0,0.22);
}

.ds-card.is-leaving {
    opacity: 0;
}

.ds-card.is-jump {
    transition: none !important;
}

.ds-card img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center top;
}

.ds-card.image-unavailable {
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f1f5f9;
}

.ds-image-fallback {
    padding: 12px;
    color: #475569;
    font-size: 14px;
    text-align: center;
}

.ds-controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 12px;
    margin-top: 18px;
}

.ds-control {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    min-height: 44px;
    padding: 10px 16px;
    border: 1px solid #073b7a;
    border-radius: 8px;
    background: #073b7a;
    color: #ffffff;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;

    transition:
        background-color 0.2s ease,
        color 0.2s ease;
}

.ds-control:hover {
    background: #041e42;
}

.ds-control:focus-visible {
    outline: 3px solid #073b7a;
    outline-offset: 3px;
}

.ds-control:disabled {
    opacity: 0.65;
    cursor: default;
}

.ds-stage:focus-visible {
    outline: 3px solid #073b7a;
    outline-offset: 4px;
    border-radius: 8px;
}

@media (max-width: 900px) {

    .ds-stage {
        height: 240px;
        --gap: 16px;
    }

}

@media (max-width: 650px) {

    .detail-slider {
        margin-top: 30px;
    }

    .detail-slider h3 {
        font-size: 21px;
        margin-bottom: 14px;
    }

    .ds-stage {
        height: 220px;
        --gap: 10px;
    }

    .ds-card {
        border-radius: 10px;
    }

    .ds-stage.has-many-images {
        display: flex;
        gap: 12px;
        overflow-x: auto;
        scroll-snap-type: x mandatory;
        overscroll-behavior-x: contain;
        height: 220px;
        padding: 10px 0;
    }

    .ds-stage.has-many-images .ds-card {
        position: relative;
        top: auto;
        left: auto;
        flex: 0 0 78%;
        width: 78%;
        height: 100%;
        transform: none !important;
        opacity: 1 !important;
        scroll-snap-align: center;
        transition: none !important;
    }

}

@media (prefers-reduced-motion: reduce) {

    .ds-card,
    .ds-control {
        transition: none !important;
    }

    .ds-stage {
        scroll-behavior: auto !important;
    }

}

`;


    /* =================================================
       INJECT STYLES ONLY WHEN REQUIRED
    ================================================= */

    function injectStyles() {

        if (
            document.getElementById(
                "detail-slider-styles"
            )
        ) return;

        const styleTag = document.createElement("style");

        styleTag.id = "detail-slider-styles";

        styleTag.textContent = css;

        document.head.appendChild(styleTag);

    }


    /* =================================================
       SLIDER STATE
    ================================================= */

    const DELAY = 3000;

    const mobile = window.matchMedia(
        "(max-width: 650px)"
    );

    let timer = null;

    let box = null;

    let stage = null;

    let pauseButton = null;

    let cards = [];

    let positions = [];

    let middle = -1;

    let currentKey = "";

    let hovered = false;

    let focused = false;

    let userPaused = false;

    let visible = true;

    let rotating = false;

    let observer = null;

    let generation = 0;

    const pendingTimeouts = new Set();

    const pendingFrames = new Set();


    /* =================================================
       TIMER HELPERS
    ================================================= */

    function stop() {

        if (timer !== null) {

            clearInterval(timer);

            timer = null;

        }

    }


    function clearPending() {

        pendingTimeouts.forEach(id => {

            clearTimeout(id);

        });

        pendingTimeouts.clear();

        pendingFrames.forEach(id => {

            cancelAnimationFrame(id);

        });

        pendingFrames.clear();

        generation++;

        rotating = false;

    }


    function later(callback, delay) {

        const id = setTimeout(() => {

            pendingTimeouts.delete(id);

            callback();

        }, delay);

        pendingTimeouts.add(id);

    }


    function nextFrame(callback) {

        const id = requestAnimationFrame(() => {

            pendingFrames.delete(id);

            callback();

        });

        pendingFrames.add(id);

    }


    /* =================================================
       IMAGE PATH NORMALIZATION
    ================================================= */

    function normalizeImagePath(path) {

        if (typeof path !== "string") return "";

        path = path.trim();

        if (!path) return "";

        if (path.startsWith("res/imgfacility")) {

            path = path.replace(

                "res/imgfacility",

                "res/img/facility"

            );

        }

        if (

            path.startsWith("res/") ||

            /^(https?:|data:|blob:|\/)/i.test(path)

        ) {

            return path;

        }

        return "res/img/" + path;

    }


    /* =================================================
       FIND SELECTED GALLERY ITEM
    ================================================= */

    function findItem() {

        if (

            typeof newsData === "undefined" ||

            !newsData ||

            typeof newsData !== "object"

        ) {

            return null;

        }

        const category = detail.dataset.category;

        const rawIndex = detail.dataset.imageIndex;

        const index = Number(rawIndex);

        if (

            category &&

            rawIndex !== undefined &&

            rawIndex !== "" &&

            newsData[category] &&

            Array.isArray(newsData[category].images) &&

            Number.isInteger(index) &&

            index >= 0

        ) {

            const selected =
                newsData[category].images[index];

            if (selected) return selected;

        }

        const titleElement =

            document.getElementById("detailTitle") ||

            detail.querySelector(".detail-text h2");

        if (!titleElement) return null;

        const title = titleElement.textContent.trim();

        for (const categoryData of Object.values(newsData)) {

            if (

                !categoryData ||

                !Array.isArray(categoryData.images)

            ) continue;

            const item = categoryData.images.find(entry => {

                return (

                    entry &&

                    typeof entry.title === "string" &&

                    entry.title.trim() === title

                );

            });

            if (item) return item;

        }

        return null;

    }


    /* =================================================
       MOBILE SLIDER MODE
    ================================================= */

    function isMobileScrollMode() {

        return mobile.matches && cards.length > 3;

    }


    /* =================================================
       SET CARD POSITION
    ================================================= */

    function setSlot(card, position) {

        if (!card) return;

        card.style.setProperty("--slot", position);

        card.style.setProperty(

            "--s",

            position === middle ? 1.06 : 1

        );

        card.style.zIndex =
            position === middle ? 2 : 1;

        card.classList.toggle(

            "is-mid",

            position === middle

        );

    }


    /* =================================================
       RESET CARD POSITIONS
    ================================================= */

    function resetPositions() {

        clearPending();

        positions = cards.map((_, index) => index);

        cards.forEach((card, index) => {

            card.classList.add("is-jump");

            card.classList.remove("is-leaving");

            setSlot(card, positions[index]);

        });

        nextFrame(() => {

            nextFrame(() => {

                cards.forEach(card => {

                    card.classList.remove("is-jump");

                });

            });

        });

    }


    /* =================================================
       ROTATING ANIMATION
    ================================================= */

    function rotate(direction = 1, manual = false) {

        if (

            !box ||

            !box.isConnected ||

            document.hidden ||

            !detail.classList.contains("active")

        ) {

            stop();

            return;

        }

        if (

            cards.length < 2 ||

            rotating ||

            isMobileScrollMode()

        ) return;

        if (

            !manual &&

            (

                motion.matches ||

                hovered ||

                focused ||

                userPaused ||

                !visible

            )

        ) return;

        const count = cards.length;

        const currentGeneration = generation;

        rotating = true;

        cards.forEach((card, index) => {

            const oldPosition = positions[index];

            const wrap = direction === 1

                ? oldPosition === 0

                : oldPosition === count - 1;

            positions[index] =

                (oldPosition - direction + count) % count;

            if (motion.matches) {

                setSlot(card, positions[index]);

                return;

            }

            if (!wrap) {

                setSlot(card, positions[index]);

                return;

            }

            card.classList.add("is-leaving");

            later(() => {

                if (
                    currentGeneration !== generation
                ) return;

                card.classList.add("is-jump");

                setSlot(card, positions[index]);

                nextFrame(() => {

                    nextFrame(() => {

                        if (

                            currentGeneration !== generation

                        ) return;

                        card.classList.remove("is-jump");

                        card.classList.remove("is-leaving");

                    });

                });

            }, 450);

        });

        if (motion.matches) {

            rotating = false;

        } else {

            later(() => {

                if (
                    currentGeneration === generation
                ) {

                    rotating = false;

                }

            }, 950);

        }

    }


    /* =================================================
       UPDATE PAUSE BUTTON
    ================================================= */

    function updatePauseButton() {

        if (!pauseButton) return;

        const unavailable =

            motion.matches ||

            isMobileScrollMode() ||

            cards.length < 2;

        pauseButton.hidden = unavailable;

        pauseButton.disabled = unavailable;

        pauseButton.textContent = userPaused

            ? "Play"

            : "Pause";

        pauseButton.setAttribute(

            "aria-label",

            userPaused

                ? "Play photo slideshow"

                : "Pause photo slideshow"

        );

    }


    /* =================================================
       START SLIDER
    ================================================= */

    function start() {

        stop();

        updatePauseButton();

        if (

            !box ||

            !box.isConnected ||

            cards.length < 2 ||

            document.hidden ||

            hovered ||

            focused ||

            userPaused ||

            !visible ||

            motion.matches ||

            isMobileScrollMode() ||

            !detail.classList.contains("active")

        ) return;

        timer = setInterval(() => {

            rotate(1);

        }, DELAY);

    }


    /* =================================================
       MANUAL SLIDER CONTROLS
    ================================================= */

    function moveManually(direction) {

        if (!stage) return;

        stop();

        if (isMobileScrollMode()) {

            const firstCard = cards[0];

            const distance = firstCard

                ? firstCard.getBoundingClientRect().width + 12

                : stage.clientWidth * 0.8;

            stage.scrollBy({

                left: direction * distance,

                behavior: motion.matches
                    ? "auto"
                    : "smooth"

            });

        } else {

            rotate(direction, true);

        }

        start();

    }


    function createControl(text, label, handler) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "ds-control";

        button.textContent = text;

        button.setAttribute("aria-label", label);

        button.addEventListener("click", handler);

        return button;

    }


    /* =================================================
       UPDATE RESPONSIVE LAYOUT
    ================================================= */

    function updateLayout() {

        if (!stage) return;

        stop();

        resetPositions();

        stage.classList.toggle(

            "has-many-images",

            cards.length > 3

        );

        if (!isMobileScrollMode()) {

            stage.scrollLeft = 0;

        }

        updatePauseButton();

        start();

    }


    /* =================================================
       REMOVE PREVIOUS SLIDER
    ================================================= */

    function destroy() {

        stop();

        clearPending();

        if (observer) {

            observer.disconnect();

            observer = null;

        }

        if (box) {

            box.remove();

        }

        box = null;

        stage = null;

        pauseButton = null;

        cards = [];

        positions = [];

        middle = -1;

        currentKey = "";

        hovered = false;

        focused = false;

        userPaused = false;

        visible = true;

        rotating = false;

    }


    /* =================================================
       BUILD SLIDER
    ================================================= */

    function build() {

        if (!detail.classList.contains("active")) {

            destroy();

            return;

        }

        const content = detail.querySelector(

            ".detail-content"

        );

        if (!content) {

            destroy();

            return;

        }

        const item = findItem();

        if (!item) {

            destroy();

            return;

        }

        const images = Array.isArray(item.images)

            ? Array.from(

                new Set(

                    item.images

                        .map(normalizeImagePath)

                        .filter(Boolean)

                )

            )

            : [];

        if (!images.length) {

            destroy();

            return;

        }

        const title = item.title || "College gallery";

        const key = JSON.stringify([

            detail.dataset.category || "",

            detail.dataset.imageIndex || "",

            title,

            images

        ]);

        if (

            box &&

            box.isConnected &&

            currentKey === key

        ) {

            start();

            return;

        }

        destroy();

        injectStyles();

        currentKey = key;


        /* ================= SLIDER CONTAINER ================= */

        box = document.createElement("div");

        box.className = "detail-slider";

        box.setAttribute("role", "region");

        box.setAttribute("aria-label", "Additional photos");

        const heading = document.createElement("h3");

        heading.textContent = "More Photos";

        stage = document.createElement("div");

        stage.className = "ds-stage";

        stage.style.setProperty("--n", images.length);

        stage.setAttribute("tabindex", "0");

        stage.setAttribute(

            "aria-label",

            "Photo gallery. Use left and right arrow keys."

        );

        const fragment = document.createDocumentFragment();


        /* ================= CREATE IMAGES ================= */

        images.forEach((src, index) => {

            const card = document.createElement("div");

            card.className = "ds-card";

            const image = document.createElement("img");

            image.loading = "lazy";

            image.decoding = "async";

            image.setAttribute("fetchpriority", "low");

            image.alt =

                title + " - Photo " + (index + 1);

            image.draggable = false;

            image.addEventListener("error", () => {

                card.classList.add("image-unavailable");

                const fallback =
                    document.createElement("span");

                fallback.className = "ds-image-fallback";

                fallback.textContent = "Photo unavailable";

                image.replaceWith(fallback);

            }, { once: true });

            image.src = src;

            card.appendChild(image);

            fragment.appendChild(card);

        });

        stage.appendChild(fragment);

        box.append(heading, stage);

        content.insertAdjacentElement("afterend", box);

        cards = Array.from(

            stage.querySelectorAll(".ds-card")

        );

        middle = cards.length >= 3

            ? Math.floor(cards.length / 2)

            : -1;

        positions = cards.map((_, index) => index);

        cards.forEach((card, index) => {

            setSlot(card, positions[index]);

        });

        stage.classList.toggle(

            "has-many-images",

            cards.length > 3

        );


        /* ================= SLIDER BUTTONS ================= */

        if (cards.length > 1) {

            const controls = document.createElement("div");

            controls.className = "ds-controls";

            const previousButton = createControl(

                "←",

                "Previous photo",

                () => moveManually(-1)

            );

            pauseButton = createControl(

                "Pause",

                "Pause photo slideshow",

                () => {

                    userPaused = !userPaused;

                    updatePauseButton();

                    start();

                }

            );

            const nextButton = createControl(

                "→",

                "Next photo",

                () => moveManually(1)

            );

            controls.append(

                previousButton,

                pauseButton,

                nextButton

            );

            box.appendChild(controls);

        }


        /* ================= KEYBOARD SUPPORT ================= */

        stage.addEventListener("keydown", e => {

            if (e.key === "ArrowLeft") {

                e.preventDefault();

                moveManually(-1);

            } else if (e.key === "ArrowRight") {

                e.preventDefault();

                moveManually(1);

            }

        });


        /* ================= HOVER PAUSE ================= */

        box.addEventListener("mouseenter", () => {

            hovered = true;

            stop();

        });

        box.addEventListener("mouseleave", () => {

            hovered = false;

            start();

        });


        /* ================= FOCUS PAUSE ================= */

        box.addEventListener("focusin", () => {

            focused = true;

            stop();

        });

        box.addEventListener("focusout", e => {

            if (

                box &&

                !box.contains(e.relatedTarget)

            ) {

                focused = false;

                start();

            }

        });


        /* ================= OFFSCREEN PAUSE ================= */

        if ("IntersectionObserver" in window) {

            visible = false;

            const observedBox = box;

            observer = new IntersectionObserver(

                entries => {

                    if (box !== observedBox) return;

                    visible = entries[0].isIntersecting;

                    start();

                },

                { threshold: 0.1 }

            );

            observer.observe(box);

        }

        updatePauseButton();

        start();

    }


    /* =================================================
       OBSERVE ONLY DETAIL SECTION
    ================================================= */

    const detailObserver = new MutationObserver(() => {

        if (detail.classList.contains("active")) {

            build();

        } else {

            destroy();

        }

    });

    detailObserver.observe(detail, {

        attributes: true,

        attributeFilter: ["class"]

    });


    /* =================================================
       GALLERY DETAIL CHANGE EVENT
    ================================================= */

    detail.addEventListener(

        "gallerydetailchange",

        build

    );


    /* =================================================
       PAUSE WHEN BROWSER TAB IS HIDDEN
    ================================================= */

    document.addEventListener(

        "visibilitychange",

        () => {

            if (document.hidden) {

                stop();

                if (box) {

                    resetPositions();

                }

            } else {

                start();

            }

        }

    );


    /* =================================================
       REDUCED MOTION SUPPORT
    ================================================= */

    motion.addEventListener("change", () => {

        stop();

        if (box) {

            resetPositions();

            updatePauseButton();

            start();

        }

    });


    /* =================================================
       RESPONSIVE SCREEN SIZE CHANGE
    ================================================= */

    mobile.addEventListener(

        "change",

        updateLayout

    );


    /* =================================================
       INITIALIZE SLIDER
    ================================================= */

    if (detail.classList.contains("active")) {

        build();

    }

})();

/* =====================================================
   END OF OPTIMIZED DETAIL SLIDER
   THE LAHORE CITY COLLEGE ZAFARWAL
===================================================== */
