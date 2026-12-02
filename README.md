# MyPortfolio | ProfitCoder

A personal web development portfolio by **Pablo Manuel Fernández Velázquez**. The site brings together my professional background, selected projects, and interest in cars in a lightweight, fast site built with Vue.

[Live portfolio](https://profitcoder.github.io/MyPortfolio/) · [GitHub profile](https://github.com/ProfitCoder)

## Explore the portfolio

| Section | What you'll find |
| --- | --- |
| **Profile** | My professional experience, education, technical skills, languages, and downloadable CVs in English and Spanish. |
| **Projects** | Selected work with links to the source code. |
| **Hobbies** | My interest in cars, links to my YouTube channels and a selection of my videos. |

The site opens as a terminal. Commands such as `start` open a full-screen menu with three interactive panels, and `cd profile`, `cd projects` or `cd hobbies` jump straight into a section. Visitors can also use the quick-command buttons or skip straight to the menu.

### Hobbies | The world of cars

Cars are one of my main interests. In my free time, I enjoy going out to spot and film them, from supercars on the street to cars on track. I share those videos on my YouTube channels, [@Mamiferillo](https://www.youtube.com/@Mamiferillo) and [@Mamiferspt](https://www.youtube.com/@Mamiferspt).

The **Lamborghini Aventador SVJ** is one of my favourite cars. In this section visitors can browse my channels and play featured videos within the site; each YouTube player only loads when its thumbnail is selected.

## Technical overview

- **Vue 3, JavaScript, and CSS** handle navigation, transitions, and the responsive interface.
- **Vite** builds the static site for GitHub Pages under `/MyPortfolio/`.
- **GitHub Actions** builds and deploys the site when `main` is updated.

| Path | Responsibility |
| --- | --- |
| `src/App.vue` | Section selector and portfolio navigation |
| `src/components/TerminalEntrada.vue` | Terminal-style entry and its commands |
| `src/components/SeccionAficion.vue` | Hobbies section, YouTube channels and featured videos |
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

- Third-party photographs and trademarks remain subject to the rights of their respective owners.

## Copyright and reuse

© 2026 Pablo Manuel Fernández Velázquez (ProfitCoder). All rights reserved in my original contributions to this portfolio.

Please obtain prior written permission before reproducing, adapting, or redistributing original project material beyond what applicable law and GitHub's terms permit. Uses that infringe these rights may be reported to the relevant platform and may lead to further action where appropriate. Third-party assets remain governed by their own licences.
