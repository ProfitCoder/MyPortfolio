# MyPortfolio | ProfitCoder

A personal web development portfolio by **Pablo Manuel Fernández Velázquez**. It brings together my professional profile, projects, and interest in automotive culture through an interactive experience built with Vue and Three.js.

[Live portfolio](https://profitcoder.github.io/MyPortfolio/) · [GitHub profile](https://github.com/ProfitCoder)

## Experience

| Section | What visitors can explore |
| --- | --- |
| **Profile** | My work experience, education, technical skills, languages, and downloadable English and Spanish CVs. |
| **Projects** | Selected work and links to the source code. |
| **Hobbies** | A cinematic tour of a Lamborghini Aventador SVJ, followed by a dashboard with my automotive YouTube channels and featured videos. |

A skippable lunar introduction leads to a full-screen, three-panel selector. The Hobbies sequence starts behind the SVJ in a 3D garage, moves to the driver's side, raises the scissor door, takes the driver's seat, and turns toward the center console. The console then becomes an interactive HTML interface. Visitors can skip the sequence and reach the dashboard directly. The dashboard also works with reduced motion enabled or when WebGL is unavailable.

## Technical overview

- **Vue 3, JavaScript, and CSS** implement section navigation, transitions, and the responsive interface.
- **Three.js and glTF** power the vehicle, garage, and camera sequence. The 3D module and models load when visitors select Hobbies.
- **Vite** builds the static site. Public assets respect the `/MyPortfolio/` base path used by GitHub Pages.

| Path | Responsibility |
| --- | --- |
| `src/App.vue` | Lunar introduction, section selector, and portfolio navigation |
| `src/components/AficionSvj.vue` | Cinematic sequence, playback controls, and interactive dashboard |
| `src/components/svj/` | 3D loading, scene setup, and camera movement |
| `scripts/optimizar-modelo.mjs` | GLB asset optimization |
| `.github/workflows/pages.yml` | Production build and GitHub Pages deployment |

## Local development

Use Node.js **24.12 or later in the 24.x series** to match the deployment environment. From the repository root, run:

```bash
npm ci
npm run dev
```

Open the local address printed by Vite. To verify the production build locally:

```bash
npm run build
npm run preview
```

GitHub Actions runs `npm ci` and `npm run build` on pushes to `main`, then publishes `dist/` to GitHub Pages.

## AI-assisted development

I use AI tools to keep pace with changes in web development and to explore ideas, prototype interactions, review code, and troubleshoot build or deployment issues. I make the project's design and integration decisions and review the results in the context of the portfolio. The site reflects both what I build and how I work with modern development tools.

## Credits and third-party assets

- **Aventador model.** [Lamborghini Aventador with Interior](https://sketchfab.com/3d-models/lamborghini-aventador-with-interior-36eb1fa54a0d4be695d4cd90c30f4ff1) by [BlackCube](https://sketchfab.com/blackcube4), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The original listing credits UltraMirage for the interior and SDC PERFORMANCE for the exterior. The GLB in this repository has been optimized for web delivery.
- **Parking garage.** [Parking Garage](https://sketchfab.com/3d-models/parking-garage-free-download-5310b7d77b70427d936ec4253fff679c) by [Idmenthal](https://sketchfab.com/idmental.id), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The WebP-textured asset remains in the repository. The live scene uses a lightweight procedural garage to reduce GPU load.
- **Rendering library.** [Three.js](https://github.com/mrdoob/three.js), licensed under MIT.
- Third-party photographs and trademarks remain subject to the rights of their respective owners.

## Copyright and reuse

© 2026 Pablo Manuel Fernández Velázquez (ProfitCoder). All rights reserved in the author's original contributions.

Please obtain prior written permission before reproducing, adapting, or redistributing original project material beyond what applicable law and GitHub's terms permit. Uses that infringe these rights may be reported to the relevant platform and may lead to further action where appropriate. Third-party assets remain governed by their own licenses.
