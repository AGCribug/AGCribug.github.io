const greetings = {
    sc: { christmas: "圣诞节快乐", newYear: "新年快乐", snow: "飘雪效果" },
    tc: { christmas: "聖誕節快樂", newYear: "新年快樂", snow: "飄雪效果" },
    en: { christmas: "Merry Christmas", newYear: "Happy New Year", snow: "Snow effect" }
};

const defaultGreetings = new WeakMap();
const snowPreferenceKey = "holiday-snow-enabled";
let language = "sc";
let decorations;

function getSiteHoliday(now) {
    // 用 UTC 日期计算星期，再把台北的午夜（UTC+8）换成时间戳。
    const taipeiOffset = 8 * 60 * 60 * 1000;
    const year = new Date(now + taipeiOffset).getUTCFullYear();
    const taipeiMidnight = (year, month, day) =>
        Date.UTC(year, month, day) - taipeiOffset;

    function getSeasonEnd(year) {
        // 从 1 月 2 日起找星期日，次日午夜恢复平日样式。
        const jan2Weekday = new Date(Date.UTC(year, 0, 2)).getUTCDay();
        const firstSundayAfterNewYear = 2 + (7 - jan2Weekday) % 7;
        return taipeiMidnight(year, 0, firstSundayAfterNewYear + 1);
    }

    const seasonEnd = getSeasonEnd(year);
    if (now < seasonEnd) {
        return { holiday: "newYear", nextChange: seasonEnd };
    }

    // 11 月 22 日开始的七天一定包含第四个星期四。
    const nov22Weekday = new Date(Date.UTC(year, 10, 22)).getUTCDay();
    const blackFriday = 23 + (4 - nov22Weekday + 7) % 7;
    const seasonStart = taipeiMidnight(year, 10, blackFriday);
    if (now < seasonStart) {
        return { holiday: "", nextChange: seasonStart };
    }

    const newYearGreetingStart = taipeiMidnight(year, 11, 26);
    if (now < newYearGreetingStart) {
        return { holiday: "christmas", nextChange: newYearGreetingStart };
    }

    return { holiday: "newYear", nextChange: getSeasonEnd(year + 1) };
}

function renderGreeting(element) {
    const lang = element.dataset.holidayGreeting;
    const holiday = document.body.dataset.holiday;
    element.textContent = greetings[lang][holiday] || defaultGreetings.get(element);
}

export function initHolidayGreeting(element, lang) {
    if (!element) {
        return;
    }
    defaultGreetings.set(element, element.textContent);
    element.dataset.holidayGreeting = lang;
    renderGreeting(element);
}

export function setHolidayLanguage(lang) {
    language = lang;
    if (decorations) {
        decorations.snowToggle.textContent = greetings[language].snow;
    }
}

function createHolidayHeaderDecoration() {
    const decoration = document.createElement("div");
    decoration.className = "holiday-header-decoration";
    decoration.setAttribute("aria-hidden", "true");

    const lights = document.createElement("div");
    lights.className = "holiday-header-lights";
    const bulbColors = ["ruby", "amber", "spruce", "ice", "berry"];

    for (let i = 0; i < 8; i++) {
        const strand = document.createElement("div");
        strand.className = "holiday-light-strand";
        bulbColors.forEach((_, index) => {
            const bulb = document.createElement("span");
            bulb.className = "holiday-light-bulb";
            bulb.dataset.color = bulbColors[(index + 2 * i) % bulbColors.length];
            strand.appendChild(bulb);
        });
        lights.appendChild(strand);
    }

    const wreath = document.createElement("div");
    wreath.className = "holiday-wreath";
    wreath.innerHTML = '<img src="images/holiday/christmas-wreath.webp" width="352" height="352" alt="" loading="lazy">';
    decoration.append(lights, wreath);
    return decoration;
}

function addChristmasDecorations() {
    const headerDecoration = createHolidayHeaderDecoration();
    const overlay = document.createElement("div");
    overlay.className = "holiday-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const snow = document.createElement("div");
    snow.className = "holiday-snow";
    const positions = [3, 8, 15, 21, 31, 39, 47, 54, 61, 68, 76, 84, 91, 97];
    positions.forEach((position, index) => {
        const flake = document.createElement("span");
        flake.style.setProperty("--left", position + "%");
        flake.style.setProperty("--size", (3 + index % 3) + "px");
        flake.style.setProperty("--duration", (15 + index * 7 % 10) + "s");
        flake.style.setProperty("--delay", (-index * 7 % 16) + "s");
        snow.appendChild(flake);
    });
    overlay.appendChild(snow);

    const scene = document.createElement("div");
    scene.className = "holiday-scene";
    scene.innerHTML = [
        '<img class="holiday-fireplace" src="images/holiday/christmas-fireplace.webp" width="448" height="321" alt="" loading="lazy">',
        '<button class="holiday-snow-toggle" type="button"></button>',
        '<img class="holiday-tree" src="images/holiday/christmas-tree-and-gifts.webp" width="272" height="392" alt="" loading="lazy">'
    ].join("");

    const snowToggle = scene.querySelector(".holiday-snow-toggle");
    snowToggle.textContent = greetings[language].snow;
    let snowEnabled = true;
    try {
        snowEnabled = localStorage.getItem(snowPreferenceKey) !== "false";
    } catch {
        // The toggle still works when storage is unavailable.
    }

    function updateSnow() {
        snow.hidden = !snowEnabled;
        snowToggle.setAttribute("aria-pressed", String(snowEnabled));
    }

    updateSnow();
    snowToggle.addEventListener("click", () => {
        snowEnabled = !snowEnabled;
        updateSnow();
        try {
            localStorage.setItem(snowPreferenceKey, String(snowEnabled));
        } catch {
            // Keep the in-page preference when storage is unavailable.
        }
    });

    document.body.appendChild(overlay);
    document.getElementById("header").after(headerDecoration);
    document.getElementById("footer").before(scene);
    return { headerDecoration, overlay, scene, snowToggle };
}

export function startSiteHoliday() {
    let timer;

    function refresh() {
        clearTimeout(timer);
        const { holiday, nextChange } = getSiteHoliday(Date.now());

        if (holiday !== (document.body.dataset.holiday || "")) {
            if (holiday) {
                document.body.dataset.holiday = holiday;
                decorations ??= addChristmasDecorations();
            } else {
                delete document.body.dataset.holiday;
                decorations.headerDecoration.remove();
                decorations.overlay.remove();
                decorations.scene.remove();
                decorations = undefined;
            }
            document.querySelectorAll("[data-holiday-greeting]").forEach(renderGreeting);
        }

        // 长时间打开网页时，也要在下一个切换点更新。
        const oneDay = 24 * 60 * 60 * 1000;
        timer = setTimeout(refresh, Math.min(nextChange - Date.now(), oneDay));
    }

    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
}
