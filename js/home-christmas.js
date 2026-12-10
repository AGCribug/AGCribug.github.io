const aurora = "/christmas/aurora-noel/";
const credits = {
    "zh-CN": ["授权与署名", "本站将作品嵌入首页，并在树上加入照片。"],
    "zh-TW": ["授權與署名", "本站將作品嵌入首頁，並在樹上加入照片。"],
    en: ["Licenses and credits", "Embedded on this site with photo ornaments added to the tree."]
};

export function createHomeChristmasTree(lang) {
    const [licenses, changes] = credits[lang] || credits.en;
    const scene = document.createElement("div");
    scene.className = "home-christmas-scene";

    const frame = document.createElement("iframe");
    frame.src = aurora + "index.html?lang=" + encodeURIComponent(lang);
    frame.title = "Aurora Noël";
    frame.allow = "camera 'self'; fullscreen 'self'";
    frame.allowFullscreen = true;

    const credit = document.createElement("p");
    credit.className = "home-christmas-credit";
    function link(href, text) {
        const anchor = document.createElement("a");
        anchor.href = href;
        anchor.textContent = text;
        return anchor;
    }
    credit.append(
        link("https://github.com/65kun/gesture-controlled-christmas-tree", "Aurora Noël · 65kun"), " · ",
        link(aurora + "licenses/credits.html", licenses), " · ",
        link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0"), " · ", changes
    );
    scene.append(frame, credit);
    return scene;
}
