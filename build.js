#!/usr/bin/env node

/**
 * Portfolio Static Site Generator
 *
 * Main build script that orchestrates the entire build process:
 * 1. Clean dist directory
 * 2. Read and parse all YAML content
 * 3. Read HTML templates
 * 4. Generate index.html (home page)
 * 5. Generate individual project pages
 * 6. Copy static assets (CSS, images)
 */

const fs = require('fs');
const path = require('path');
const { parseYAML } = require('./lib/yaml-parser');
const { render } = require('./lib/template-engine');
const { readAllFiles, copyDir, ensureDir, cleanDir } = require('./lib/file-utils');

// Configuration
const CONTENT_DIR = path.join(__dirname, 'content');
const TEMPLATES_DIR = path.join(__dirname, 'templates');
const ASSETS_DIR = path.join(__dirname, 'assets');
const DIST_DIR = path.join(__dirname, 'dist');

/**
 * Main build function
 */
function build() {
    console.log('🏗️  Building portfolio site...\n');

    // Step 1: Clean dist directory
    console.log('Cleaning dist directory...');
    cleanDir(DIST_DIR);
    ensureDir(DIST_DIR);

    // Step 2: Load content
    console.log('Loading content...');
    const bio = loadBio();
    const projects = loadProjects();
    console.log(`  ✓ Loaded bio and ${projects.length} projects`);

    // Step 3: Load templates
    console.log('Loading templates...');
    const templates = loadTemplates();
    console.log('  ✓ Loaded templates');

    // Step 4: Generate home page
    console.log('Generating home page...');
    generateHomePage(bio, projects, templates);
    console.log('  ✓ Generated index.html');

    // Step 5: Generate project pages
    console.log('Generating project pages...');
    ensureDir(path.join(DIST_DIR, 'projects'));
    projects.forEach(project => {
        generateProjectPage(project, templates);
    });
    console.log(`  ✓ Generated ${projects.length} project pages`);

    // Step 6: Copy static assets
    console.log('Copying assets...');
    ensureDir(path.join(DIST_DIR, 'css'));
    ensureDir(path.join(DIST_DIR, 'images'));

    // Copy CSS
    const cssSource = path.join(ASSETS_DIR, 'css');
    const cssTarget = path.join(DIST_DIR, 'css');
    if (fs.existsSync(cssSource)) {
        copyDir(cssSource, cssTarget);
        console.log('  ✓ Copied CSS');
    }

    // Copy images
    const imagesSource = path.join(ASSETS_DIR, 'images');
    const imagesTarget = path.join(DIST_DIR, 'images');
    if (fs.existsSync(imagesSource)) {
        copyDir(imagesSource, imagesTarget);
        console.log('  ✓ Copied images');
    }

    // Build summary
    console.log('\n✅ Build complete!');
    console.log(`   Generated 1 home page + ${projects.length} project pages`);
    console.log(`   Output: ${DIST_DIR}/`);
}

/**
 * Load bio YAML file
 * @returns {object} Parsed bio data
 */
function loadBio() {
    const bioPath = path.join(CONTENT_DIR, 'bio.yml');
    const bioContent = fs.readFileSync(bioPath, 'utf8');
    return parseYAML(bioContent);
}

/**
 * Load all project YAML files
 * @returns {object[]} Array of parsed project data
 */
function loadProjects() {
    const projectsDir = path.join(CONTENT_DIR, 'projects');
    const projectFiles = fs.readdirSync(projectsDir)
        .filter(file => file.endsWith('.yml') || file.endsWith('.yaml'));

    return projectFiles.map(file => {
        const filePath = path.join(projectsDir, file);
        const content = fs.readFileSync(filePath, 'utf8');
        return parseYAML(content);
    }).sort((a, b) => {
        // Sort by date, most recent first
        return new Date(b.date) - new Date(a.date);
    });
}

/**
 * Load all template files
 * @returns {object} Object with template names as keys
 */
function loadTemplates() {
    return {
        layout: fs.readFileSync(path.join(TEMPLATES_DIR, 'layout.html'), 'utf8'),
        home: fs.readFileSync(path.join(TEMPLATES_DIR, 'home.html'), 'utf8'),
        project: fs.readFileSync(path.join(TEMPLATES_DIR, 'project.html'), 'utf8')
    };
}

/**
 * Generate home page (index.html)
 * @param {object} bio - Bio data
 * @param {object[]} projects - Array of projects
 * @param {object} templates - Template strings
 */
function generateHomePage(bio, projects, templates) {
    // Render home page content
    const homeContent = render(templates.home, { bio, projects });

    // Wrap in layout
    const html = render(templates.layout, {
        title: `${bio.name} - ${bio.title}`,
        basePath: '',
        content: homeContent
    });

    // Write to disk
    fs.writeFileSync(path.join(DIST_DIR, 'index.html'), html);
}

/**
 * Generate individual project page
 * @param {object} project - Project data
 * @param {object} templates - Template strings
 */
function generateProjectPage(project, templates) {
    // Render project content
    const projectContent = render(templates.project, { project });

    // Wrap in layout
    const html = render(templates.layout, {
        title: project.title,
        basePath: '../',
        content: projectContent
    });

    // Write to disk
    const outputPath = path.join(DIST_DIR, 'projects', `${project.slug}.html`);
    fs.writeFileSync(outputPath, html);
}

// Run the build
try {
    build();
} catch (error) {
    console.error('\n❌ Build failed:');
    console.error(error.message);
    console.error(error.stack);
    process.exit(1);
}
