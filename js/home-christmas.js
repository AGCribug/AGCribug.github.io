const aurora = "/christmas/aurora-noel/";

export function createHomeChristmasTree(lang) {
    const languageQuery = "?lang=" + encodeURIComponent(lang);
    const scene = document.createElement("div");
    scene.className = "home-christmas-scene";

    const frame = document.createElement("iframe");
    frame.src = aurora + "index.html" + languageQuery;
    frame.title = "Aurora Noël";
    frame.allow = "camera 'self'; fullscreen 'self'";
    frame.allowFullscreen = true;

    const credit = document.createElement("p");
    credit.className = "home-christmas-credit";
    const attribution = document.createElement("a");
    attribution.href = aurora + "licenses/credits.html" + languageQuery;
    attribution.textContent = "Aurora Noël · 65kun";
    credit.append(attribution);
    scene.append(frame, credit);
    return scene;
}
