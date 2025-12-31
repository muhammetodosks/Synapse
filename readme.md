
# Synapse: AI-Native Workspace

**Version:** 1.0.0  
**License:** MIT  
**Platform:** Web / Desktop

## Overview

Synapse is a "No-Simulation" text and code editor built for the AI era. Unlike traditional editors that use simple autocomplete, Synapse integrates deeply with Google's **Gemini 2.5 Flash** and **Imagen 3** models to provide real-time, context-aware assistance.

There are no pre-scripted responses. Every button click initiates a live negotiation with a Neural Network.

## Features

-   **Smart Continue (✨):** The AI reads your document's context and writes the next paragraph or code block for you, matching your style.
-   **Deep Analysis (🔍):** Get a one-click audit of your content.
    -   *For Code:* Detects bugs, complexity, and missing types.
    -   *For Writing:* Checks tone, pacing, and clarity.
-   **Visualizer (🎨):** Generates a high-fidelity image based on the abstract concepts in your text using Imagen 3.
-   **Context Chat:** A side-panel where you can ask questions about your specific document (e.g., "Refactor the selected function to be recursive").

## Requirements

1.  **Node.js & NPM** (for local development)
2.  **Google Gemini API Key**: This application **requires** a valid API key with access to:
    -   `gemini-2.5-flash`
    -   `imagen-4.0-generate-001`

The API Key must be provided in the environment as `process.env.API_KEY`.

## Installation & Setup

1.  Clone the repository.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Set your API Key in the environment (or .env file).
4.  Run the application:
    ```bash
    npm start
    ```

## Usage

1.  **Type** your content in the main editor window.
2.  Use the **Toolbar** at the top to trigger AI actions.
3.  Use the **Sidebar** to chat with the AI about your work.

## License

MIT License

Copyright (c) 2024 Synapse Dev

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED.
