/**
 * Custom YAML parser - supports basic key-value, arrays, and multiline strings
 * No external dependencies, just clean parsing logic
 */

/**
 * Parse YAML string into JavaScript object
 * @param {string} yamlString - YAML content
 * @returns {object} Parsed JavaScript object
 */
function parseYAML(yamlString) {
    const lines = yamlString.split('\n');
    const result = {};
    let currentKey = null;
    let currentArray = null;
    let multilineContent = [];
    let multilineKey = null;
    let inMultiline = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const trimmed = line.trim();

        // Skip empty lines and comments
        if (!trimmed || trimmed.startsWith('#')) {
            continue;
        }

        const indent = line.search(/\S/);

        // Handle multiline string content
        if (inMultiline) {
            if (indent > 0 && line[indent] !== '-') {
                // Still in multiline block
                multilineContent.push(line.substring(indent));
                continue;
            } else {
                // End of multiline block
                result[multilineKey] = multilineContent.join('\n').trim();
                multilineContent = [];
                multilineKey = null;
                inMultiline = false;
                // Don't skip this line, process it below
            }
        }

        // Handle array items (indented with -)
        if (trimmed.startsWith('-')) {
            const value = trimmed.substring(1).trim();

            // Check if it's a nested object in array (like social links)
            if (value.includes(':')) {
                const nestedObj = {};
                const colonIndex = value.indexOf(':');
                const nestedKey = value.substring(0, colonIndex).trim();
                const nestedValue = value.substring(colonIndex + 1).trim();
                nestedObj[nestedKey] = nestedValue;

                // Look ahead for more properties of this object
                let j = i + 1;
                while (j < lines.length) {
                    const nextLine = lines[j];
                    const nextTrimmed = nextLine.trim();
                    const nextIndent = nextLine.search(/\S/);

                    if (nextIndent > indent && nextTrimmed && !nextTrimmed.startsWith('-')) {
                        const nextColonIndex = nextTrimmed.indexOf(':');
                        if (nextColonIndex > 0) {
                            const key = nextTrimmed.substring(0, nextColonIndex).trim();
                            const val = nextTrimmed.substring(nextColonIndex + 1).trim();
                            if (key && val) {
                                nestedObj[key] = val;
                                i = j;
                                j++;
                            } else {
                                break;
                            }
                        } else {
                            break;
                        }
                    } else {
                        break;
                    }
                }

                if (currentArray) {
                    currentArray.push(nestedObj);
                }
            } else {
                // Simple array item
                if (currentArray) {
                    currentArray.push(value);
                }
            }
            continue;
        }

        // Handle key-value pairs
        if (trimmed.includes(':')) {
            const colonIndex = trimmed.indexOf(':');
            const key = trimmed.substring(0, colonIndex).trim();
            const value = trimmed.substring(colonIndex + 1).trim();

            if (value === '|') {
                // Start of multiline string
                inMultiline = true;
                multilineKey = key;
                multilineContent = [];
            } else if (!value) {
                // Key with no value - likely followed by array or nested object
                currentKey = key;
                currentArray = [];
                result[key] = currentArray;
            } else {
                // Simple key-value pair
                result[key] = value;
                currentKey = key;
                currentArray = null;
            }
        }
    }

    // Handle any remaining multiline content
    if (inMultiline && multilineKey) {
        result[multilineKey] = multilineContent.join('\n').trim();
    }

    return result;
}

module.exports = { parseYAML };
