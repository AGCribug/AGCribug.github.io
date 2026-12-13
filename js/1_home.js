import { createHomeChristmasTree } from "./home-christmas.js";

// 1_Home 初始化入口
window.initHomePage = function (pageId) {
    const template = document.querySelector(".home-gallery-template");
    if (template) {
        let gallery;
        let setGalleryPaused;
        let tree;
        const updateGallery = () => {
            if (document.body.dataset.holiday) {
                setGalleryPaused?.(true);
                gallery?.remove();
                gallery = setGalleryPaused = undefined;
                if (!tree) {
                    tree = createHomeChristmasTree(document.documentElement.lang);
                    template.after(tree.element);
                }
            } else if (!gallery) {
                tree?.dispose();
                tree = undefined;
                gallery = document.importNode(template.content.firstElementChild, true);
                template.after(gallery);
                setGalleryPaused = initPhotoGallery(gallery);
                setGalleryPaused?.(false);
            }
        };

        updateGallery();
        document.addEventListener("siteholidaychange", updateGallery);
        window.disposeHomePage = () => {
            document.removeEventListener("siteholidaychange", updateGallery);
            setGalleryPaused?.(true);
            tree?.dispose();
            window.disposeHomePage = undefined;
        };
    }
    loadLatestNewsToHome(pageId);
};

// 1.1_照片展示廊
function initPhotoGallery(gallery) {
    if (!gallery) {
        return;
    }

    const images = Array.from(
        gallery.querySelectorAll("img")
    );

    const buttons = Array.from(
        gallery.querySelectorAll(".controls button")
    );

    if (images.length === 0) {
        return;
    }

    let currentImageIndex = 0;
    let touchStartX = 0;
    let touchStartY = 0;
    let touchDistanceX = 0;
    let swipeDirection = 0;
    let nearbyImageIndex = 0;
    let isHorizontalSwipe = false;
    let isAnimating = false;
    let paused = true;
    let autoPlayTimer;

    function getNearbyIndex(direction) {
        return (
            currentImageIndex +
            direction +
            images.length
        ) % images.length;
    }

    function updateButtons() {
        buttons.forEach((button, index) => {
            button.classList.toggle(
                "active",
                index === currentImageIndex
            );
        });
    }

    function resetImagePositions() {
        images.forEach((image, index) => {
            image.style.transition = "none";

            image.style.transform =
                index === currentImageIndex
                    ? "translateX(0)"
                    : "translateX(100%)";

            image.classList.toggle(
                "active",
                index === currentImageIndex
            );
        });

        updateButtons();

        gallery.offsetWidth;

        window.requestAnimationFrame(() => {
            images.forEach(image => {
                image.style.transition = "";
            });
        });
    }

    function slideToImage(nextIndex, direction = 1) {
        if (
            isAnimating ||
            nextIndex === currentImageIndex
        ) {
            return;
        }

        isAnimating = true;

        const currentImage =
            images[currentImageIndex];

        const nextImage =
            images[nextIndex];

        const entryPosition =
            direction > 0 ? 100 : -100;

        const exitPosition =
            direction > 0 ? -100 : 100;

        images.forEach(image => {
            image.style.transition = "none";
        });

        currentImage.style.transform =
            "translateX(0)";

        nextImage.style.transform =
            `translateX(${entryPosition}%)`;

        nextImage.classList.add("active");

        // 强制浏览器记录动画开始位置
        nextImage.offsetWidth;

        currentImage.style.transition =
            "transform 0.4s ease";

        nextImage.style.transition =
            "transform 0.4s ease";

        currentImage.style.transform =
            `translateX(${exitPosition}%)`;

        nextImage.style.transform =
            "translateX(0)";

        window.setTimeout(() => {
            currentImageIndex = nextIndex;
            isAnimating = false;
            resetImagePositions();
        }, 400);
    }

    function showNextImage() {
        const nextIndex = getNearbyIndex(1);
        const direction =
            currentImageIndex === images.length - 1
                ? -1
                : 1;
        slideToImage(nextIndex, direction);
    }

    function showPreviousImage() {
        slideToImage(
            getNearbyIndex(-1),
            -1
        );
    }

    function restartAutoPlay() {
        clearInterval(autoPlayTimer);
        if (!paused) {
            autoPlayTimer = setInterval(showNextImage, 6000);
        }
    }

    buttons.forEach((button, index) => {
        button.onclick = function () {
            if (index === currentImageIndex) {
                return;
            }

            const direction =
                index > currentImageIndex ? 1 : -1;

            slideToImage(index, direction);
            restartAutoPlay();
        };
    });

    gallery.ontouchstart = function (event) {
        if (isAnimating) {
            return;
        }

        const touch = event.touches[0];

        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        touchDistanceX = 0;
        swipeDirection = 0;
        isHorizontalSwipe = false;

        clearInterval(autoPlayTimer);
    };

    gallery.ontouchmove = function (event) {
        if (isAnimating) {
            return;
        }

        const touch = event.touches[0];

        const distanceX =
            touch.clientX - touchStartX;

        const distanceY =
            touch.clientY - touchStartY;

        // 尚未确定方向时，先判断是横滑还是纵滑
        if (!isHorizontalSwipe) {
            if (
                Math.abs(distanceX) <
                Math.abs(distanceY)
            ) {
                return;
            }

            if (Math.abs(distanceX) < 8) {
                return;
            }

            isHorizontalSwipe = true;
        }

        touchDistanceX = distanceX;

        // 左滑为下一张，右滑为上一张
        const newDirection =
            distanceX < 0 ? 1 : -1;

        if (newDirection !== swipeDirection) {
            swipeDirection = newDirection;

            nearbyImageIndex =
                getNearbyIndex(swipeDirection);

            images.forEach((image, index) => {
                image.style.transition = "none";

                if (
                    index !== currentImageIndex &&
                    index !== nearbyImageIndex
                ) {
                    image.style.transform =
                        "translateX(100%)";
                }
            });
        }

        const galleryWidth =
            gallery.clientWidth;

        const movementPercent =
            (distanceX / galleryWidth) * 100;

        const nearbyStartPosition =
            swipeDirection > 0 ? 100 : -100;

        images[currentImageIndex].style.transform =
            `translateX(${movementPercent}%)`;

        images[nearbyImageIndex].style.transform =
            `translateX(${
                nearbyStartPosition +
                movementPercent
            }%)`;

        images[nearbyImageIndex]
            .classList.add("active");
    };

    gallery.ontouchend = function () {
        if (
            isAnimating ||
            !isHorizontalSwipe
        ) {
            restartAutoPlay();
            return;
        }

        const minimumSwipeDistance =
            Math.min(
                80,
                gallery.clientWidth * 0.2
            );

        const currentImage =
            images[currentImageIndex];

        const nearbyImage =
            images[nearbyImageIndex];

        currentImage.style.transition =
            "transform 0.3s ease";

        nearbyImage.style.transition =
            "transform 0.3s ease";

        if (
            Math.abs(touchDistanceX) >=
            minimumSwipeDistance
        ) {
            isAnimating = true;

            const exitPosition =
                swipeDirection > 0 ? -100 : 100;

            currentImage.style.transform =
                `translateX(${exitPosition}%)`;

            nearbyImage.style.transform =
                "translateX(0)";

            window.setTimeout(() => {
                currentImageIndex =
                    nearbyImageIndex;

                isAnimating = false;
                resetImagePositions();
                restartAutoPlay();
            }, 300);
        } else {
            // 滑动距离不足，回弹到原图
            const nearbyPosition =
                swipeDirection > 0 ? 100 : -100;

            currentImage.style.transform =
                "translateX(0)";

            nearbyImage.style.transform =
                `translateX(${nearbyPosition}%)`;

            window.setTimeout(() => {
                resetImagePositions();
                restartAutoPlay();
            }, 300);
        }
    };

    gallery.ontouchcancel = function () {
        resetImagePositions();
        restartAutoPlay();
    };

    resetImagePositions();
    return (shouldPause) => {
        if (paused === shouldPause) return;
        paused = shouldPause;
        restartAutoPlay();
    };
}

// 1.2_首页自动读取最新新闻
function loadLatestNewsToHome(pageId) {
    const homeNewsList =
        document.getElementById("home-news-list");

    if (!homeNewsList) {
        return;
    }

    const currentPageId =
        pageId ||
        window.location.hash.replace("#", "") ||
        "1_home_sc";

    const langSuffix =
        currentPageId.replace("1_home", "") ||
        "_sc";

    const newsUrl =
        `parts/5_news${langSuffix}.html`;

    fetch(newsUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error(
                    `Couldn't load ${newsUrl}`
                );
            }

            return response.text();
        })
        .then(html => {
            const doc =
                new DOMParser().parseFromString(
                    html,
                    "text/html"
                );

            const newsTypes = Array.from(
                doc.querySelectorAll(".news-type")
            );

            homeNewsList.innerHTML = "";

            newsTypes.forEach(newsType => {
                const sourceTitle =
                    newsType.querySelector("h2");

                const sourceItems = Array.from(
                    newsType.querySelectorAll(
                        ".news-item"
                    )
                ).slice(0, 3);

                if (
                    !sourceTitle ||
                    sourceItems.length === 0
                ) {
                    return;
                }

                const homeNewsType =
                    document.createElement("section");

                homeNewsType.className =
                    "home-news-type";

                const title =
                    document.createElement("h3");

                title.className =
                    "home-news-type-title";

                title.textContent =
                    sourceTitle.textContent.trim();

                const itemList =
                    document.createElement("div");

                itemList.className =
                    "home-news-type-list";

                sourceItems.forEach(item => {
                    const sourceDate =
                        item.querySelector(
                            ".news-date"
                        );

                    const sourceText =
                        item.querySelector(
                            ".news-text"
                        );

                    if (
                        !sourceDate ||
                        !sourceText
                    ) {
                        return;
                    }

                    const newsItem =
                        document.createElement("div");

                    newsItem.className =
                        "home-news-item";

                    const date =
                        document.createElement("span");

                    date.className =
                        "home-news-date";

                    date.textContent =
                        sourceDate.textContent.trim();

                    const text =
                        document.createElement("span");

                    text.className =
                        "home-news-text";

                    // 保留 strong、sub、sup、em 等标签
                    text.innerHTML =
                        sourceText.innerHTML.trim();

                    newsItem.appendChild(date);
                    newsItem.appendChild(text);

                    itemList.appendChild(newsItem);
                });

                homeNewsType.appendChild(title);
                homeNewsType.appendChild(itemList);

                homeNewsList.appendChild(
                    homeNewsType
                );
            });
        })

    .catch(error => {
        const errorMessages = {
            "_sc": "首页新闻加载失败：",
            "_tc": "首頁新聞載入失敗：",
            "_en": "Failed to load news on the home page:"
        };
        console.warn(
            errorMessages[langSuffix] ||
            errorMessages["_sc"],
            error
        );
    });
}
