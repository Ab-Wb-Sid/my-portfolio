# Abdul Wahab Siddiqi | Portfolio

![The home page: my name in 3D letters behind a table tennis table](docs/preview.jpg)

**Live:** [ab-wb-sid-portfolio.netlify.app](https://ab-wb-sid-portfolio.netlify.app)

One ping-pong ball runs through the whole site. Play a rally against my name, then scroll: 9,000 small balls build each section, from a spinning sun to a robot to the skills globe, and end up back on the table for "Your serve".

## Built with

- [Three.js](https://threejs.org) for the 3D court and the balls, which move on the graphics card
- [GSAP](https://gsap.com) with ScrollTrigger and SplitText for scroll animation
- [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- Plain HTML, CSS and JavaScript modules, with no build step

## Run it

```bash
npx serve .
```

Opening `index.html` directly won't work, because browsers block modules on `file://`.

## Where things are

| File | What it does |
| --- | --- |
| `work.js` | Projects and skills: edit the content here |
| `index.html` | The rest of the words |
| `style.css` | Layout and colours |
| `main.js` | Scrolling, project pages, the skills globe and the form |
| `court.js` | The table tennis game |
| `swarm.js` | The 9,000 balls |
| `img/` | `p5.webp` is a project's cover, `5-1.webp` its first screenshot |

The previous React version is on the [`portfolio-og`](https://github.com/Ab-Wb-Sid/my-portfolio/tree/portfolio-og) branch.
