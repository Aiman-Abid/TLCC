/* =====================================================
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
        height: 170px;
        --gap: 10px;
    }

    .ds-card {
        border-radius: 10px;
    }

}

@media (prefers-reduced-motion: reduce) {

    .ds-card {
        transition: none !important;
    }

}

`;

    function injectStyles() {

        if (document.getElementById("detail-slider-styles")) {

            return;

        }

        const styleTag = document.createElement("style");

        styleTag.id = "detail-slider-styles";

        styleTag.textContent = css;

        document.head.appendChild(styleTag);

    }


    /* =================================================
       SLIDER STATE
    ================================================= */

    const DELAY = 3000;

    let timer = null;

    let box = null;

    let stage = null;

    let cards = [];

    let positions = [];

    let middle = -1;

    let currentKey = "";

    let hovered = false;

    let visible = true;

    let observer = null;

    let generation = 0;

    const pendingTimeouts = new Set();


    /* =================================================
       HELPERS
    ================================================= */

    function stop() {

        if (timer !== null) {

            clearInterval(timer);

            timer = null;

        }

    }

    function clearPending() {

        pendingTimeouts.forEach(id => clearTimeout(id));

        pendingTimeouts.clear();

        generation++;

    }

    function later(callback, delay) {

        const id = setTimeout(() => {

            pendingTimeouts.delete(id);

            callback();

        }, delay);

        pendingTimeouts.add(id);

    }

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

        if (typeof newsData === "undefined") {

            return null;

        }

        const category = detail.dataset.category;

        const index = Number(detail.dataset.imageIndex);

        if (

            category &&

            newsData[category] &&

            Number.isInteger(index)

        ) {

            return newsData[category].images[index] || null;

        }

        const titleElement = detail.querySelector(

            ".detail-text h2"

        );

        if (!titleElement) return null;

        const title = titleElement.textContent.trim();

        for (const categoryData of Object.values(newsData)) {

            const item = (categoryData.images || []).find(

                entry => entry.title.trim() === title

            );

            if (item) return item;

        }

        return null;

    }


    /* =================================================
       SET CARD POSITION
    ================================================= */

    function setSlot(card, position) {

        card.style.setProperty("--slot", position);

        card.style.setProperty(

            "--s",

            position === middle ? 1.06 : 1

        );

        card.style.zIndex = position === middle ? 2 : 1;

        card.classList.toggle(

            "is-mid",

            position === middle

        );

    }


    /* =================================================
       ROTATING ANIMATION
    ================================================= */

    function rotate() {

        if (

            !box ||

            !box.isConnected ||

            document.hidden ||

            motion.matches ||

            !detail.classList.contains("active")

        ) {

            stop();

            return;

        }

        const count = cards.length;

        if (count < 2) return;

        const currentGeneration = generation;

        cards.forEach((card, index) => {

            const wrap = positions[index] === 0;

            positions[index] =

                (positions[index] - 1 + count) % count;

            if (!wrap) {

                setSlot(card, positions[index]);

                return;

            }

            card.classList.add("is-leaving");

            later(() => {

                if (currentGeneration !== generation) return;

                card.classList.add("is-jump");

                setSlot(card, positions[index]);

                requestAnimationFrame(() => {

                    requestAnimationFrame(() => {

                        if (

                            currentGeneration !== generation

                        ) return;

                        card.classList.remove("is-jump");

                        card.classList.remove("is-leaving");

                    });

                });

            }, 450);

        });

    }


    /* =================================================
       START SLIDER
    ================================================= */

    function start() {

        stop();

        if (

            cards.length < 2 ||

            document.hidden ||

            hovered ||

            !visible ||

            motion.matches ||

            !detail.classList.contains("active")

        ) return;

        timer = setInterval(rotate, DELAY);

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

        cards = [];

        positions = [];

        currentKey = "";

        hovered = false;

        visible = true;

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

        if (!content) return;

        const item = findItem();

        if (!item) {

            destroy();

            return;

        }

        const key =

            (detail.dataset.category || "") +

            ":" +

            (detail.dataset.imageIndex || "") +

            ":" +

            item.title;

        if (box && currentKey === key) {

            start();

            return;

        }

        destroy();

        const images = Array.isArray(item.images)

            ? item.images

                .map(normalizeImagePath)

                .filter(Boolean)

            : [];

        if (!images.length) return;

        injectStyles();

        currentKey = key;

        box = document.createElement("div");

        box.className = "detail-slider";

        box.dataset.key = key;

        const heading = document.createElement("h3");

        heading.textContent = "More Photos";

        stage = document.createElement("div");

        stage.className = "ds-stage";

        stage.style.setProperty("--n", images.length);

        stage.setAttribute("aria-label", "Additional photos");

        const fragment = document.createDocumentFragment();

        images.forEach((src, index) => {

            const card = document.createElement("div");

            card.className = "ds-card";

            const image = document.createElement("img");

            image.loading = "lazy";

            image.decoding = "async";

            image.alt =

                item.title + " - Photo " + (index + 1);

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


        /* =============================================
           PAUSE WHEN MOUSE IS OVER SLIDER
        ============================================= */

        stage.addEventListener("mouseenter", () => {

            hovered = true;

            stop();

        });

        stage.addEventListener("mouseleave", () => {

            hovered = false;

            start();

        });


        /* =============================================
           PAUSE WHEN SLIDER IS OFF SCREEN
        ============================================= */

        if ("IntersectionObserver" in window) {

            observer = new IntersectionObserver(

                entries => {

                    visible = entries[0].isIntersecting;

                    start();

                },

                { threshold: 0.1 }

            );

            observer.observe(box);

        }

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

    detail.addEventListener(

        "gallerydetailchange",

        build

    );


    /* =================================================
       PAUSE WHEN BROWSER TAB IS HIDDEN
    ================================================= */

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            stop();

        } else {

            start();

        }

    });


    /* =================================================
       REDUCED MOTION SUPPORT
    ================================================= */

    motion.addEventListener("change", start);

    if (detail.classList.contains("active")) {

        build();

    }

})();
