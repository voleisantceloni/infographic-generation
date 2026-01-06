# Infographic Generation

Generate volleyball match infographics using the Strategy Pattern.

## Installation

```bash
npm install
```

## Usage

The main entry point is `index.js`. Use it to generate different types of media:

```bash
node index.js <media-type> [options]
```

Or use the npm script:

```bash
npm run generate <media-type> [options]
```

### Available Media Types

#### gameweek-summary

Generate a summary infographic for a specific gameweek showing all matches, results, and statistics.

**Options:**
- `--gameweek, -g` (required): Gameweek date in format `dd-mm-yyyy`
- `--format, -f` (optional): Output format - `png` (default), `pdf`, or `html`
- `--output, -o` (optional): Custom output directory

**Examples:**

```bash
# Generate PNG for October 5, 2025
node index.js gameweek-summary --gameweek 05-10-2025

# Generate PDF
node index.js gameweek-summary -g 05-10-2025 -f pdf

# Generate HTML to custom directory
node index.js gameweek-summary -g 05-10-2025 -f html -o ./custom-output

# Using npm script
npm run generate gameweek-summary -- -g 05-10-2025
```

## Architecture

The project uses a clean, self-contained architecture where each infographic type has its own folder:

```
infographic-generation/
├── index.js                                        # Main entry point with CLI
├── output/                                         # Generated files
├── src/
│   ├── infographics/
│   │   ├── infographic-generator.js                # Infographic registry
│   │   ├── gameweek-summary/
│   │   │   ├── gameweek-summary.js                 # Logic
│   │   │   ├── gameweek-summary.hbs                # Template
│   │   │   └── gameweek-summary.css                # Styles
│   │   └── [Future infographics...]                # Each in its own folder
│   ├── lib/
│   │   └── media-renderer.js                       # Media output renderer (HTML/PNG/PDF)
│   └── constants.js                                # Shared constants
└── templates/                                      # Legacy templates
```

## Adding New Infographics

1. Create a new folder in `src/infographics/` with your infographic name:

```
src/infographics/new-infographic/
├── new-infographic.js        # Logic
├── new-infographic.hbs       # Template
└── new-infographic.css       # Styles
```

2. Implement the infographic class:

```javascript
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Handlebars from 'handlebars';
import MediaRenderer from '../../lib/media-renderer.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class NewInfographic {
  constructor() {
    this.name = 'new-infographic';
    this.mediaRenderer = new MediaRenderer();
  }

  async execute(options) {
    // Read template and CSS from same folder
    const templateSource = fs.readFileSync(
      path.join(__dirname, './new-infographic.hbs'),
      'utf8'
    );
    const css = fs.readFileSync(
      path.join(__dirname, './new-infographic.css'),
      'utf8'
    );
    
    // Your logic here...
    
    return outputPath;
  }
}

export default NewInfographic;
```

3. Register it in `index.js`:

```javascript
import NewInfographic from './src/infographics/new-infographic/new-infographic.js';
generator.registerInfographic('new-infographic', new NewInfographic());
```

3. Add command configuration in yargs

## Points Calculation

Volleyball points are calculated as follows:
- **3 points**: Win 3-0 or 3-1
- **2 points**: Win 3-2
- **1 point**: Loss 2-3
- **0 points**: Loss 0-3 or 1-3
