<p align="center">
  <img src="public/og-image.png" alt="OPR Card Generator" width="600" />
</p>

<p align="center">
  Generate AI-powered unit cards for your <a href="https://onepagerules.com">One Page Rules</a> armies.<br/>
  Import your army list, snap a photo of your minis, and get beautiful custom cards ready to print.
</p>

<p align="center">
  <a href="https://chemaalfonso.github.io/opr-card-generator/">Live Demo</a>
</p>

---

## How It Works

1. **Import** — Grab your army share link from [Army Forge](https://army-forge.onepagerules.com) and paste it in the app.
2. **Generate** — Hit *Generate Card Art* to create unique artwork for each unit. Optionally upload a photo of your miniature and the AI will base the art on it.
3. **Export & Print** — Print double-sided cards or export them as images. Translate to any language before exporting.

> **Customize your cards** — Set a scene environment for the card art, choose a card frame, and assign tiers to your units to give them distinct visual styles.

## Examples

Upload a photo of your miniatures and the AI generates card art that matches them:

<table>
  <tr>
    <th>Your Miniature</th>
    <th>Generated Card</th>
    <th>Your Miniature</th>
    <th>Generated Card</th>
  </tr>
  <tr>
    <td><img src="docs/examples/goblin-leader-mini.jpg" alt="Goblin Leader miniature" width="260" /></td>
    <td><img src="docs/examples/goblin-leader-card.png" alt="Goblin Leader card" width="200" /></td>
    <td><img src="docs/examples/saurian-veteran-mini.jpg" alt="Saurian Veteran miniature" width="260" /></td>
    <td><img src="docs/examples/saurian-veteran-card.png" alt="Saurian Veteran card" width="200" /></td>
  </tr>
  <tr>
    <td><img src="docs/examples/trolls-mini.jpg" alt="Trolls miniature" width="260" /></td>
    <td><img src="docs/examples/trolls-card.png" alt="Trolls card" width="200" /></td>
    <td><img src="docs/examples/gators-mini.jpg" alt="Gators miniature" width="260" /></td>
    <td><img src="docs/examples/gators-card.png" alt="Gators card" width="200" /></td>
  </tr>
  <tr>
    <td><img src="docs/examples/cave-beasts-mini.jpg" alt="Cave Beasts miniature" width="260" /></td>
    <td><img src="docs/examples/cave-beasts-card.png" alt="Cave Beasts card" width="200" /></td>
    <td><img src="docs/examples/raptor-riders-mini.jpg" alt="Raptor Riders miniature" width="260" /></td>
    <td><img src="docs/examples/raptor-riders-card.png" alt="Raptor Riders card" width="200" /></td>
  </tr>
</table>

Each card also has a back side with a **Rules Reference** containing all the special rules for that unit:

<p align="center">
  <img src="docs/examples/goblin-leader-back.png" alt="Goblin Leader — Rules Reference" width="200" />
  &nbsp;&nbsp;
  <img src="docs/examples/saurian-veteran-back.png" alt="Saurian Veteran — Rules Reference" width="200" />
  &nbsp;&nbsp;
  <img src="docs/examples/raptor-riders-back.png" alt="Raptor Riders — Rules Reference" width="200" />
</p>

## Getting Started

### Prerequisites

- A free [Google Gemini API key](https://aistudio.google.com/apikey)

### Run Locally

```bash
git clone https://github.com/ChemaAlfonso/opr-card-generator.git
cd opr-card-generator
npm install
npm run dev
```

Open `http://localhost:5173`, enter your Gemini API key, and you're ready to go.

## Tech Stack

- **Vue 3** + TypeScript + Vite
- **Tailwind CSS v4**
- **Google Gemini** for AI card art generation
- **html-to-image** + **JSZip** for card export

## License

MIT
