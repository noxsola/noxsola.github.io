# NoxSola · Yizhuo Liang (梁毅卓)

Bilingual academic homepage and CV for **Yizhuo Liang (梁毅卓)**, hosted on GitHub Pages at [https://alex-ghost599.github.io/](https://alex-ghost599.github.io/).

Built with Jekyll, Jekyll Scholar, and `al_folio_core`, with an English default ([index.html](index.html) / [cv.html](cv.html)) and full Simplified Chinese counterpart ([zh.html](zh.html) / [cv-zh.html](cv-zh.html)).

## Local build and preview

```bash
bash bin/site install   # first run; installs gems into vendor/bundle/
bash bin/site build     # generates _site/
bash bin/site serve     # local preview at http://127.0.0.1:4000
```

## Deployment

Pushes to `main` trigger [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which builds the site with Jekyll and deploys `_site/` to GitHub Pages.

## Project layout

| File | Purpose |
| --- | --- |
| `_data/i18n/{en,zh}.yml` | Bilingual homepage and CV copy, research layers, projects, After Hours gallery, and UI labels. |
| `_data/profile.yml` | Shared contact links, joint affiliations (Shenzhen Loop Area Institute × Xidian University), and education timeline. |
| `_bibliography/papers.bib` | Accepted and published papers with Chinese translations, CCF ranks, acceptance rates, layer tags, and DOI links. |
| `_layouts/{research-site,home-content,cv-content,selected-paper}.html` | Shared shell, homepage, CV, and publication citation layouts. |
| `assets/css/research-site.css` | Dark observatory design system, responsive layout, reduced-motion support, and print-ready light CV rules. |
| `assets/js/site-motion.js` | Interactive inference field canvas (`attend / prune / compress / speculate`), GSAP reveals and counters, LLM stack diagram, publication filter, lightbox, and corner Loopback Mina companion. |
| `assets/js/language-switch.js` | Section-preserving `EN / 中文` language switch and scroll-spy navigation. |
| `assets/fonts/` | Local `Inter` variable font and `EB Garamond` italic (`OFL.txt`, SIL OFL 1.1). |
| `assets/vendor/` | Local `gsap.min.js` v3.14.2 (`GSAP-LICENSE.txt`). |

The `al-folio` license notice is preserved in [LICENSE](LICENSE).
