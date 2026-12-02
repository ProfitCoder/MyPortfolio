# MyPortfolio | ProfitCoder

A personal web development portfolio by **Pablo Manuel Fernández Velázquez**. The site brings together my professional background, selected projects, and interest in cars through an interactive experience built with Vue and Three.js.

[Live portfolio](https://profitcoder.github.io/MyPortfolio/) · [GitHub profile](https://github.com/ProfitCoder)

## Explore the portfolio

| Section | What you'll find |
| --- | --- |
| **Profile** | My professional experience, education, technical skills, languages, and downloadable CVs in English and Spanish. |
| **Projects** | Selected work with links to the source code. |
| **Hobbies** | An interactive automotive experience built around a Lamborghini Aventador SVJ, with links to my YouTube channels and a selection of my videos. |

A skippable lunar introduction leads to a full-screen menu with three interactive panels. Each panel opens a dedicated section.

### Hobbies | The world of cars

Cars are one of my main interests. In my free time, I enjoy going out to spot and film them, from supercars on the street to cars on track. I share those videos on my YouTube channels, [@Mamiferillo](https://www.youtube.com/@Mamiferillo) and [@Mamiferspt](https://www.youtube.com/@Mamiferspt).

The **Lamborghini Aventador SVJ** is one of my favourite cars and the centrepiece of this section. The camera moves around the SVJ in a 3D parking garage, passes through the driver's window, and approaches the centre console. The console then becomes an interactive dashboard where visitors can browse my channels and play featured videos within the site.

Visitors can skip the sequence at any point. The dashboard is also available with reduced motion enabled or when WebGL is unavailable.

## Technical overview

- **Vue 3, JavaScript, and CSS** handle navigation, transitions, and the responsive interface.
- **Three.js and glTF** power the garage, vehicle, and camera sequence. The 3D scene and its assets load when visitors select Hobbies.
- **Vite** builds the static site for GitHub Pages under `/MyPortfolio/`.
- **GitHub Actions** builds and deploys the site when `main` is updated.

| Path | Responsibility |
| --- | --- |
| `src/App.vue` | Lunar introduction, section selector, and portfolio navigation |
| `src/components/AficionSvj.vue` | Hobbies sequence, playback controls, and interactive dashboard |
| `src/components/svj/` | Model loading, 3D scene setup, and camera movement |
| `scripts/optimizar-modelo.mjs` | GLB asset optimisation |
| `.github/workflows/pages.yml` | Production build and GitHub Pages deployment |

## Local development

Use **Node.js 24.12 or later within the 24.x series** to match the deployment environment. From the repository root, run:

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. To build and preview the production version:

```bash
npm run build
npm run preview
```

GitHub Actions installs dependencies with `npm ci`, builds the application, and publishes the contents of `dist/` to GitHub Pages.

## AI-assisted development

I use AI tools to keep pace with changes in web development and support my learning. They help me explore ideas, prototype interactions, review code, and troubleshoot build or deployment issues. I make the project's design and integration decisions and review how the results work in the portfolio.

## Credits and third-party assets

- **Aventador model.** [Lamborghini Aventador with Interior](https://sketchfab.com/3d-models/lamborghini-aventador-with-interior-36eb1fa54a0d4be695d4cd90c30f4ff1) by [BlackCube](https://sketchfab.com/blackcube4), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original listing credits UltraMirage for the interior and SDC PERFORMANCE for the exterior. The GLB was optimised for web delivery.
- **Parking garage.** [Parking Garage](https://sketchfab.com/3d-models/parking-garage-free-download-5310b7d77b70427d936ec4253fff679c) by [Idmenthal](https://sketchfab.com/idmental.id), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its textures were converted to WebP for this project.
- **Rendering library.** [Three.js](https://github.com/mrdoob/three.js), licensed under MIT.
- Third-party photographs and trademarks remain subject to the rights of their respective owners.

## Copyright and reuse

© 2026 Pablo Manuel Fernández Velázquez (ProfitCoder). All rights reserved in my original contributions to this portfolio.

Please obtain prior written permission before reproducing, adapting, or redistributing original project material beyond what applicable law and GitHub's terms permit. Uses that infringe these rights may be reported to the relevant platform and may lead to further action where appropriate. Third-party assets remain governed by their own licences.
