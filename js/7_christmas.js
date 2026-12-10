import { christmasPhotos } from "./christmas-photos.js";

const project = "https://github.com/65kun/gesture-controlled-christmas-tree";
const assetLicense = "https://creativecommons.org/licenses/by/4.0/";
const aurora = "/christmas/aurora-noel/";
const languages = {
    sc: { code: "zh-CN", album: "圣诞相册", credits: "许可与署名", changes: "本站嵌入并本地化界面，音乐默认关闭，另附相册。" },
    tc: { code: "zh-TW", album: "聖誕相簿", credits: "授權與署名", changes: "本站嵌入並在地化介面，音樂預設關閉，另附相簿。" },
    en: { code: "en", album: "Christmas album", credits: "Licenses and credits", changes: "Embedded and localized for this site, with music off by default and a separate photo album." }
};

window.initChristmasPage = function (lang) {
    const page = document.querySelector(".christmas-page");
    if (!page) return;

    const copy = languages[lang] || languages.sc;
    const frame = document.createElement("iframe");
    frame.src = aurora + "index.html?lang=" + copy.code;
    frame.title = "Aurora Noël";
    frame.allow = "camera 'self'; fullscreen 'self'";
    frame.allowFullscreen = true;
    page.querySelector(".christmas-stage").replaceChildren(frame);

    const album = page.querySelector(".christmas-album");
    album.setAttribute("aria-label", copy.album);
    album.replaceChildren(...christmasPhotos.map(photo => {
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.href = photo.src;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const image = document.createElement("img");
        image.src = photo.src;
        image.alt = photo.alt[lang] || photo.alt.sc;
        image.loading = "lazy";
        image.decoding = "async";
        link.append(image);
        item.append(link);
        return item;
    }));

    function creditLink(href, label) {
        const link = document.createElement("a");
        link.href = href;
        link.textContent = label;
        return link;
    }

    page.querySelector(".christmas-credit").replaceChildren(
        creditLink(project, "Aurora Noël · 65kun"), " · ",
        creditLink(aurora + "licenses/credits.html", copy.credits), " · ",
        creditLink(assetLicense, "CC BY 4.0"), " · ", copy.changes
    );
};
