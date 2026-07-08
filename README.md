# Gyan IT & Choice Centre

This is the front-end application for the Gyan IT & Choice Centre.

## Security Fix - Backend Proxy

To avoid exposing backend API keys and URLs in client-side code, a Node.js Express proxy server has been implemented.

## Requirements
* Node.js (v14 or higher recommended)

## Setup

1.  **Install dependencies:**
    npm install

2.  **Configure Environment Variables:**
    Copy .env.example to .env and fill in the Google Apps Script URLs.
    cp .env.example .env

3.  **Run the Server:**
    Run: npm run start &
    The application will run by default on http://localhost:3000.

## Architecture
The static HTML files now make requests to local endpoints (/api/main, /api/login), which the server.js proxy forwards to the correct backend APIs securely.
