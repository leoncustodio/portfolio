/**
 * Custom template engine with {{}} syntax
 * Supports variables, loops, and conditionals
 */

/**
 * Render template with data
 * @param {string} template - Template string
 * @param {object} data - Data object
 * @returns {string} Rendered HTML
 */
function render(template, data) {
    let result = template;

    // Handle {{#each}} loops (must be done first, and handles nesting internally)
    result = renderEach(result, data);

    // Handle {{#if}} conditionals
    result = renderIf(result, data);

    // Handle simple {{variable}} replacements
    result = renderVariables(result, data);

    return result;
}

/**
 * Find matching {{/each}} for a given {{#each}} position
 * Handles nested {{#each}} blocks correctly
 */
function findMatchingEachEnd(template, startPos) {
    let depth = 1;
    let pos = startPos;

    while (pos < template.length && depth > 0) {
        const openMatch = template.substring(pos).match(/\{\{#each/);
        const closeMatch = template.substring(pos).match(/\{\{\/each\}\}/);

        if (!closeMatch) {
            return -1; // No closing tag found
        }

        const openPos = openMatch ? openMatch.index : Infinity;
        const closePos = closeMatch.index;

        if (openPos < closePos) {
            depth++;
            pos += openPos + 7; // length of "{{#each"
        } else {
            depth--;
            if (depth === 0) {
                return pos + closePos;
            }
            pos += closePos + 9; // length of "{{/each}}"
        }
    }

    return -1;
}

/**
 * Render {{#each array}} loops
 * @param {string} template - Template string
 * @param {object} data - Data object
 * @returns {string} Rendered template
 */
function renderEach(template, data) {
    let result = template;
    let searchPos = 0;

    while (true) {
        // Find next {{#each
        const eachMatch = result.substring(searchPos).match(/\{\{#each\s+(\w+(?:\.\w+)?)\}\}/);

        if (!eachMatch) {
            break; // No more {{#each}} blocks
        }

        const startPos = searchPos + eachMatch.index;
        const arrayPath = eachMatch[1];
        const contentStart = startPos + eachMatch[0].length;

        // Find the matching {{/each}}
        const endPos = findMatchingEachEnd(result, contentStart);

        if (endPos === -1) {
            // No matching end tag, skip this one
            searchPos = contentStart;
            continue;
        }

        const loopContent = result.substring(contentStart, endPos);
        const array = getNestedValue(data, arrayPath);

        let replacement = '';

        if (Array.isArray(array)) {
            replacement = array.map(item => {
                let itemContent = loopContent;

                if (typeof item === 'object') {
                    // Recursively render nested {{#each}} blocks
                    itemContent = renderEach(itemContent, item);
                    // Handle {{#if}} in the loop content
                    itemContent = renderIf(itemContent, item);
                    // Replace {{key}} with item.key
                    itemContent = renderVariables(itemContent, item);
                } else {
                    // Replace {{this}} with the item value
                    itemContent = itemContent.replace(/\{\{this\}\}/g, item);
                }

                return itemContent;
            }).join('');
        }

        // Replace the entire {{#each}}...{{/each}} block with the rendered content
        result = result.substring(0, startPos) + replacement + result.substring(endPos + 9);

        // Continue searching from where we left off
        searchPos = startPos + replacement.length;
    }

    return result;
}

/**
 * Render {{#if condition}} conditionals
 * @param {string} template - Template string
 * @param {object} data - Data object
 * @returns {string} Rendered template
 */
function renderIf(template, data) {
    const ifRegex = /\{\{#if\s+(\w+(?:\.\w+)?)\}\}([\s\S]*?)\{\{\/if\}\}/g;

    return template.replace(ifRegex, (match, conditionPath, content) => {
        const value = getNestedValue(data, conditionPath);

        // Check truthiness
        if (value && (typeof value !== 'object' || (Array.isArray(value) && value.length > 0))) {
            return content;
        }

        return '';
    });
}

/**
 * Render {{variable}} replacements
 * @param {string} template - Template string
 * @param {object} data - Data object
 * @returns {string} Rendered template
 */
function renderVariables(template, data) {
    const variableRegex = /\{\{(\w+(?:\.\w+)?)\}\}/g;

    return template.replace(variableRegex, (match, varPath) => {
        const value = getNestedValue(data, varPath);

        if (value === null || value === undefined) {
            return '';
        }

        return value;
    });
}

/**
 * Get nested value from object using dot notation
 * @param {object} obj - Object to query
 * @param {string} path - Dot-notation path (e.g., "project.title")
 * @returns {*} Value at path
 */
function getNestedValue(obj, path) {
    const parts = path.split('.');
    let current = obj;

    for (const part of parts) {
        if (current === null || current === undefined) {
            return undefined;
        }
        current = current[part];
    }

    return current;
}

module.exports = { render };
