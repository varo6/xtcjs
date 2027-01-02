<div align="center">

<a href="https://xtcjs.app">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img src=".github/assets/logo-light.svg" alt="XTC.js" width="300">
  </picture>
</a>

<br>

Convert manga, comics and PDFs to XTC for your e-ink reader, in your browser.

Works with XTEink X4, X4 Pro and X3, and with the Seeed Studio reTerminal Sticky.

[![Files converted](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.xtcjs.app%2Fapi%2Fstats&query=%24.totals.total&label=files%20converted&color=504941)](https://xtcjs.app)
![Monthly visitors](https://img.shields.io/badge/monthly%20visitors-19k+-504941?style=flat)
[![CI](https://github.com/varo6/xtcjs/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/varo6/xtcjs/actions/workflows/ci.yml)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Bun](https://img.shields.io/badge/Bun-000000?style=flat&logo=bun&logoColor=white)
[![License](https://img.shields.io/badge/license-MIT-504941?style=flat)](LICENSE)

<sub>Made with ❤️ by <a href="https://github.com/varo6">varo6</a> & <a href="https://github.com/sodafmr">sodafmr</a></sub>

[Open the app](https://xtcjs.app) | [Quick start](#quick-start) | [Supported readers](#supported-readers) | [FAQ](#faq) | [Contributing](CONTRIBUTING.md) | [Blog](https://xtcjs.app/blog)

<img src=".github/assets/result.webp" alt="A comic page in color with its bottom part marked, and next to it that part in black and white as the reader shows it" width="830">

<sub>A comic page and one of the three screens XTC.js makes from it with the default settings. Page from <a href="https://www.peppercarrot.com/en/webcomic/ep06_The-Potion-Contest.html">Pepper&amp;Carrot, episode 6</a> by David Revoy, translated by Alex Gryson, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>, cropped and converted to black and white.</sub>

</div>

## About

XTC.js is a free and open source web app for XTEink readers and for the Seeed Studio reTerminal Sticky. It turns comics (CBZ and CBR files), PDFs, images and videos into XTC, the page format these readers use. You choose your reader, and the app resizes every page for its screen and splits comic and PDF pages into pieces that are easier to read.

Your files are converted on your own device and are never uploaded. There is nothing to install and no account to create. After your first visit, you can also convert files without an internet connection.

## Quick start

1. Open [xtcjs.app](https://xtcjs.app) and choose the tab for your file. **Image** and **Video** are under **Extra**.
2. Choose your reader under **Target Device**.
3. Add one or more files and press **Convert**.
4. Press **Preview** to see sample pages, and download the result. **Download All** saves a ZIP file, which you unzip before copying the files.
5. Copy the file to your reader. With the CrossPoint Reader firmware, you can also send it over Wi-Fi from **File Transfer**, as its [guide](https://github.com/crosspoint-reader/crosspoint-reader/blob/HEAD/docs/webserver.md) explains.

<div align="center">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/assets/app-dark.webp">
  <img src=".github/assets/app-light.webp" alt="The XTC.js converter with the file area, the target device and the page settings" width="720">
</picture>
</div>

## Supported readers

| Reader | Page size | Notes |
|---|---|---|
| XTEink X4 and X4 Pro | 480×800 | |
| XTEink X3 | 528×792 | |
| Seeed Studio reTerminal Sticky | 480×800 | Needs [CrossPoint Reader](https://github.com/crosspoint-reader/crosspoint-reader). The files don't open in the original Seeed firmware. [Read the introduction](https://xtcjs.app/blog/introducing-sticky). |

XTC.js doesn't make files for Kindle or Kobo. [Kindle Comic Converter](https://github.com/ciromattia/kcc) supports those readers.

## Features

| Tab | Files it converts |
|---|---|
| **Manga / Comics** | CBZ and CBR, with the title, author and chapters from ComicInfo |
| **PDF** | PDF, with its title, author and bookmarks |
| **Image** | JPG, PNG, WebP, GIF, BMP and JPEG XL |
| **Video** | MP4, WebM, MKV, AVI and MOV, if your browser can play the file |

- Split pages into overlapping thirds or into halves, so the text is large enough to read.
- Split the double pages of a CBZ or CBR in the order you read them, from right to left for manga or from left to right for Western comics.
- Choose the contrast and the dithering, which draws gray tones with patterns of black and white dots.
- Export XTC in black and white, or XTCH with four gray levels (experimental).
- Merge several CBZ, PDF, XTC or XTCH files of the same type in **Merge / Split**, or split one by page ranges or into equal parts.
- Edit the title, author and table of contents of an XTC or XTCH file in **Metadata**, under **Extra**.

## FAQ

<details>
<summary><b>Which settings should I use?</b></summary>

Each converter starts with these settings, so try them first.

| Setting | Manga / Comics | PDF | Image and Video |
|---|---|---|---|
| **Orientation** | Landscape | Landscape | Portrait |
| **Page Split** | Overlapping thirds | Overlapping thirds | Not used |
| **Dithering** | Floyd-Steinberg | Atkinson | Floyd-Steinberg |
| **Contrast** | Medium | None | Medium |

**Contrast** is in **Advanced Settings**.
</details>

<details>
<summary><b>Why do my pages look faint?</b></summary>

Change **Contrast** in **Advanced Settings** and compare the results in the preview. PDFs start at None, and each level makes the text darker. Comics start at Medium. Strong and Maximum can turn light grays white, and Light keeps more of the gray areas.
</details>

<details>
<summary><b>Why are my pages cut into pieces?</b></summary>

A full manga page is hard to read on a small screen, so the app splits it into larger pieces that overlap. To see whole pages, choose **Portrait** under **Orientation**. In Landscape, **No split** also keeps each page whole, but smaller.

To keep only the double pages whole, uncheck **Split wide pages**. If your comic reads from left to right, choose **Comics (left to right)** under **Reading Direction**.
</details>

<details>
<summary><b>Why is the first page not split?</b></summary>

The app treats the first page of a comic or a PDF as its cover and keeps it whole. If your file starts directly with the story or the text, open **Advanced Settings** and uncheck **Treat first page as cover**.
</details>

<details>
<summary><b>How do I convert a paper with two columns?</b></summary>

In the **PDF** tab, choose **Portrait** under **Orientation** and **Two-column paper (4 pages)** under **Page Split**. Then uncheck **Treat first page as cover** in **Advanced Settings**, so the first page is split too.
</details>

<details>
<summary><b>Which dithering should I use?</b></summary>

- **Floyd-Steinberg** works well for most manga and detailed art.
- **Atkinson** gives sharper results for pages with a lot of text.
- **Sierra Lite** is lighter and suits high-contrast art.
- **Ordered** uses a regular pattern with a retro look.
- **None** turns gradients into flat areas.
</details>

<details>
<summary><b>What is the difference between XTC and XTCH?</b></summary>

XTC stores pages in pure black and white. XTCH stores four gray levels, which can look better with soft shading, and its files are about twice as big. To make XTCH files, check **2-bit grayscale (XTCH, experimental)**.
</details>

<details>
<summary><b>How do I join chapters into one file with a chapter list?</b></summary>

1. Convert all the chapters for the same reader, as XTC or as XTCH, and download them.
2. Open **Merge / Split** and add the converted files in reading order.
3. Check **Create a chapter for each file** and press **Merge**.

The file names become the chapter titles. If you merge CBZ or PDF files directly, their titles and chapters are lost.
</details>

<details>
<summary><b>How do I split a CBR?</b></summary>

**Merge / Split** doesn't open CBR files. Convert the CBR first and then split the XTC file.
</details>

<details>
<summary><b>Why does my JPEG XL file fail?</b></summary>

Your browser has to support JPEG XL. Use Chrome 155, Firefox 158 or Safari 17, or a later version. This also applies to CBZ and CBR files with JPEG XL pages.
</details>

<details>
<summary><b>Can I use it on my phone?</b></summary>

Yes, in any modern browser. Large files need more memory, so on a phone convert one volume at a time and download each one before you start the next.
</details>

<details>
<summary><b>How long are my converted files kept?</b></summary>

They stay in your browser for about four and a half hours, and the app removes the old ones when you open a converter again. A new conversion in the same tab replaces the earlier results. Files from **Merge / Split** and **Metadata** aren't kept, so download them before you leave the page.
</details>

<details>
<summary><b>What does the app send to your server?</b></summary>

Your files and their names stay in your browser. After each conversion, the app tells our server whether the file was a PDF or something else, so we can count how many are made.

If you use the manga search at the top of the app, the text you type goes through our server to the site it searches. We also count the clicks on the download links in those search results. The app loads its fonts from Google, and Cloudflare, which hosts the site, counts the visits.
</details>

## Development

You need [Bun](https://bun.sh).

```bash
git clone https://github.com/varo6/xtcjs.git
cd xtcjs
bun install
bun run dev
```

The development server runs at `http://localhost:5173`. The app uses React, TypeScript, Vite and PDF.js, and converts the pages in web workers.

## Self-hosting

With Docker, clone the repository, run `docker compose up --build` in its folder and open `http://localhost:3000`. Conversion counts and searches then go through your own server.

## Contributing

Ideas, bug reports and pull requests are welcome. To report a problem or suggest something, [open an issue](https://github.com/varo6/xtcjs/issues). You need a free GitHub account. If you want to change the code, [CONTRIBUTING.md](CONTRIBUTING.md) explains where things are, how to test them and what to include in the pull request.

## Credits

XTC.js is made by [varo6](https://github.com/varo6) and [sodafmr](https://github.com/sodafmr). It started as a browser port of [cbz2xtc](https://github.com/tazua/cbz2xtc).

Thanks to the [Seeed Studio team behind reTerminal Sticky](https://www.seeedstudio.com/sticky/), and to everyone who reports bugs and sends ideas.

## License

XTC.js is available under the [MIT License](LICENSE). The comic page shown above belongs to David Revoy and has its own license.
