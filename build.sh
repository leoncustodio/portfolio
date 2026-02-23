#!/bin/bash
# Simple build script wrapper that finds and uses Node.js

# Try to find node in common locations
if command -v node &> /dev/null; then
    node build.js
elif [ -f ~/.asdf/installs/nodejs/16.13.0/bin/node ]; then
    ~/.asdf/installs/nodejs/16.13.0/bin/node build.js
elif [ -f /usr/local/bin/node ]; then
    /usr/local/bin/node build.js
elif [ -f /opt/homebrew/bin/node ]; then
    /opt/homebrew/bin/node build.js
else
    echo "Error: Node.js not found. Please install Node.js or update the path in build.sh"
    exit 1
fi
