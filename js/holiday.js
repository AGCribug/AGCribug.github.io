import { getAstronomicalSeason } from "./astronomical-season.js";

const greetings = {
    sc: { christmas: "圣诞节快乐", newYear: "新年快乐" },
    tc: { christmas: "聖誕節快樂", newYear: "新年快樂" },
    en: { christmas: "Merry Christmas", newYear: "Happy New Year" }
};

const defaultGreetings = new WeakMap();
let decorations;

function getSiteHoliday(now) {
    const year = new Date(now).getUTCFullYear();
    function getSeasonEnd(year) {
        // 从 1 月 2 日起找星期日，次日午夜恢复平日样式。
        const jan2Weekday = new Date(Date.UTC(year, 0, 2)).getUTCDay();
        const firstSundayAfterNewYear = 2 + (7 - jan2Weekday) % 7;
        return Date.UTC(year, 0, firstSundayAfterNewYear + 1);
    }

    const seasonEnd = getSeasonEnd(year);
    if (now < seasonEnd) {
        return { holiday: "newYear", nextChange: seasonEnd };
    }

    // 11 月 22 日开始的七天一定包含第四个星期四。
    const nov22Weekday = new Date(Date.UTC(year, 10, 22)).getUTCDay();
    const blackFriday = 23 + (4 - nov22Weekday + 7) % 7;
    const seasonStart = Date.UTC(year, 10, blackFriday);
    if (now < seasonStart) {
        return { holiday: "", nextChange: seasonStart };
    }

    const newYearGreetingStart = Date.UTC(year, 11, 26);
    if (now < newYearGreetingStart) {
        return { holiday: "christmas", nextChange: newYearGreetingStart };
    }

    return { holiday: "newYear", nextChange: getSeasonEnd(year + 1) };
}

function renderGreeting(element) {
    const lang = element.dataset.holidayGreeting;
    const holiday = document.body.dataset.holiday;
    const greeting = greetings[lang][holiday];
    if (!greeting) {
        element.textContent = defaultGreetings.get(element);
        return;
    }

    const link = document.createElement("a");
    link.className = "holiday-greeting-link";
    link.href = "/" + lang + "/Christmas";
    link.textContent = greeting;
    link.setAttribute("aria-label", greeting + " · Aurora Noël");
    element.replaceChildren(link);
}

export function initHolidayGreeting(element, lang) {
    if (!element) {
        return;
    }
    defaultGreetings.set(element, element.textContent);
    element.dataset.holidayGreeting = lang;
    renderGreeting(element);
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
            const phase = (index + 2 * i) % bulbColors.length;
            bulb.className = "holiday-light-bulb";
            bulb.dataset.color = bulbColors[phase];
            bulb.style.setProperty("--light-delay", (-phase * 600) + "ms");
            strand.appendChild(bulb);
        });
        lights.appendChild(strand);
    }

    const wreath = document.createElement("div");
    wreath.className = "holiday-wreath";
    wreath.innerHTML = '<img src="images/holiday/christmas-wreath.webp" width="352" height="352" alt="" loading="lazy"><span class="holiday-wreath-lights"></span>';

    const snowflake = document.createElement("div");
    snowflake.className = "holiday-snow-ornament";
    snowflake.innerHTML = '<img src="images/holiday/snowflake-ornament.svg" width="96" height="96" alt="" loading="lazy">';
    decoration.append(lights, snowflake, wreath);
    return decoration;
}

function addChristmasDecorations() {
    const header = document.getElementById("header");
    const headerDecoration = createHolidayHeaderDecoration();
    const sideLights = document.createElement("div");
    sideLights.className = "holiday-side-lights";
    sideLights.setAttribute("aria-hidden", "true");
    function alignSideLights() {
        sideLights.style.top = header.getBoundingClientRect().height + "px";
    }
    alignSideLights();
    const headerResize = new ResizeObserver(alignSideLights);
    headerResize.observe(header, { box: "border-box" });

    const scene = document.createElement("div");
    scene.className = "holiday-scene";
    scene.setAttribute("aria-hidden", "true");
    scene.innerHTML = [
        '<div class="holiday-fireplace"><img src="images/holiday/christmas-fireplace.webp" width="448" height="321" alt="" loading="lazy"></div>',
        '<img class="holiday-tree" src="images/holiday/christmas-tree-and-gifts.webp" width="272" height="392" alt="" loading="lazy">',
        '<div class="holiday-mobile-scene"><img src="images/holiday/christmas-mobile-scene.webp" width="800" height="400" alt="" loading="lazy"></div>'
    ].join("");

    header.after(headerDecoration);
    document.getElementById("footer").before(scene);
    document.body.appendChild(sideLights);
    return { headerDecoration, headerResize, sideLights, scene };
}

export function startSiteHoliday() {
    let timer;

    function refresh() {
        clearTimeout(timer);
        const now = Date.now();
        const { holiday, nextChange } = getSiteHoliday(now);
        const astronomicalSeason = getAstronomicalSeason(now);
        document.body.dataset.season = holiday ? "winter" : astronomicalSeason.season;

        if (holiday !== (document.body.dataset.holiday || "")) {
            if (holiday) {
                document.body.dataset.holiday = holiday;
                decorations ??= addChristmasDecorations();
            } else {
                delete document.body.dataset.holiday;
                decorations.headerResize.disconnect();
                decorations.headerDecoration.remove();
                decorations.sideLights.remove();
                decorations.scene.remove();
                decorations = undefined;
            }
            document.querySelectorAll("[data-holiday-greeting]").forEach(renderGreeting);
        }

        // 长时间打开网页时，也要在下一个切换点更新。
        const oneDay = 24 * 60 * 60 * 1000;
        timer = setTimeout(refresh, Math.min(nextChange, astronomicalSeason.nextChange, now + oneDay) - Date.now());
    }

    refresh();
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pageshow", refresh);
}
