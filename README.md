# Portfolio Static Site Generator

A minimalist custom-built static site generator with **zero external dependencies**. Built entirely from scratch using only Node.js built-in modules (`fs`, `path`).

## Features

- **Custom YAML parser** - Parse content files without external libraries
- **Custom template engine** - Simple `{{}}` syntax with loops and conditionals
- **Minimalist design** - Clean white background, dark text, generous whitespace
- **Zero dependencies** - Only Node.js built-ins, no npm packages required
- **Easy content management** - Add projects by creating YAML files
- **Fast builds** - Generates complete site in milliseconds

## Project Structure

```
portfolio/
├── build.js                    # Main build script
├── build.sh                    # Build wrapper script
├── package.json                # Project config (no dependencies)
├── lib/
│   ├── yaml-parser.js          # Custom YAML parser
│   ├── template-engine.js      # Custom template engine
│   └── file-utils.js           # File system helpers
├── content/
│   ├── bio.yml                 # Your bio and contact info
│   └── projects/               # One YAML file per project
│       ├── project-1.yml
│       └── project-2.yml
├── templates/
│   ├── layout.html             # Base HTML structure
│   ├── home.html               # Home page template
│   └── project.html            # Project detail template
├── assets/
│   ├── css/
│   │   └── style.css           # Minimalist styling
│   └── images/
│       └── projects/           # Project images
└── dist/                       # Generated site (gitignored)
```

## Quick Start

### Build the Site

```bash
# Using the wrapper script (recommended)
./build.sh

# Or directly with Node.js
node build.js

# Or with npm
npm run build
```

### View the Site

Open `dist/index.html` in your browser, or serve with any static file server:

```bash
# Using Python
python3 -m http.server -d dist 8000

# Using Node.js (if you have http-server installed globally)
npx http-server dist

# Using PHP
php -S localhost:8000 -t dist
```

Then visit `http://localhost:8000`

## Adding a New Project

1. **Create a YAML file** in `content/projects/`:

```yaml
slug: my-awesome-project
title: My Awesome Project
description: |
  Detailed description of your project.
  Can span multiple lines.
location: Your Location
date: 2026-02-23
period: February 2026
tags:
  - JavaScript
  - React
  - Node.js
mainImage: my-awesome-project/main.jpg
gallery:
  - my-awesome-project/screenshot-1.jpg
  - my-awesome-project/screenshot-2.jpg
link: https://github.com/yourusername/project
```

2. **Add images** to `assets/images/projects/my-awesome-project/`

3. **Rebuild** the site:

```bash
./build.sh
```

The new project will appear on your home page and have its own detail page at `dist/projects/my-awesome-project.html`.

## Updating Your Bio

Edit `content/bio.yml`:

```yaml
name: Your Name
title: Your Title
description: |
  Your bio description.
  Multiple lines supported.
email: your.email@example.com
social:
  - name: GitHub
    url: https://github.com/yourusername
  - name: LinkedIn
    url: https://linkedin.com/in/yourprofile
```

## Template Syntax

The custom template engine supports:

### Variables
```html
{{name}}
{{project.title}}
```

### Loops
```html
{{#each projects}}
  <h3>{{title}}</h3>
{{/each}}
```

### Conditionals
```html
{{#if link}}
  <a href="{{link}}">View Project</a>
{{/if}}
```

### Array Items
```html
{{#each tags}}
  <span>{{this}}</span>
{{/each}}
```

## Deployment

### GitHub Pages

```bash
# Build the site
./build.sh

# Push to gh-pages branch
git subtree push --prefix dist origin gh-pages
```

### Netlify / Vercel

- **Build command**: `node build.js`
- **Publish directory**: `dist`

### Manual Deployment

Build locally and upload the `dist/` directory to any web server.

## Customization

### Styling

Edit `assets/css/style.css` to customize the design. The current design follows minimalist principles:
- White background (#ffffff)
- Dark text (#1a1a1a)
- Clean sans-serif fonts
- Generous whitespace (2rem spacing)
- No borders, shadows, or gradients

### Templates

Modify files in `templates/` to change the HTML structure:
- `layout.html` - Base HTML wrapper
- `home.html` - Home page with bio and project gallery
- `project.html` - Individual project detail pages

## Architecture

This SSG is built from first principles with clean, understandable code:

- **lib/yaml-parser.js** (~120 lines) - Line-by-line YAML parser with state machine
- **lib/template-engine.js** (~200 lines) - Regex-based template renderer with proper nesting
- **lib/file-utils.js** (~60 lines) - File system operations wrapper
- **build.js** (~170 lines) - Main orchestrator that ties everything together

Total codebase: ~550 lines of clean, well-commented code.

## Requirements

- Node.js (v12 or higher)
- No other dependencies!

## License

MIT

## Contributing

This is a personal portfolio generator, but feel free to fork and adapt it for your own use!
