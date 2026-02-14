<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>


NetSphere
NetSphere is a first-person, spatial identity browser set in a decentralized 3D grid world. It reimagines digital identity not as a flat profile page, but as a physical presence in a vast, interconnected void.
In NetSphere, users navigate a gravity-influenced "Grid" where floating geometric spheres represent individual network nodes—other people and their decentralized data.
🌐 The Vision
Digital identity is currently siloed and static. NetSphere explores a future where:
Identity is Spatial: You navigate data as a physical territory.
Identity is Fluid: You manage multiple W3C Decentralized Identifiers (DIDs), switching between public personas and "Shadow Masks" (ephemeral, self-destructing aliases) seamlessly.
Content is Pinned: User data—thoughts, reviews, memes, and receipts—is discovered by "unfolding" a user's sphere, creating a localized immersive "space" within the global grid.
✨ Key Features
First-Person Navigation: A heavy, physics-based movement system (WASD + Mouse) that makes exploring the grid feel tactile and atmospheric.
Identity Ledger: A robust HUD for managing your DIDs. Create "Primary Proxies" for long-term reputation or "Shadow Aliases" for zero-trace interactions.
Ephemeral Shadow Masks: Generate identities with a built-in TTL (Time-To-Live). Once the timer expires, the DID and its local metadata are purged from the ledger.
Spatial Unfolding: Double-click on any sphere to expand its local "Space." This pulls decentralized content (generated via Gemini API) into your immediate environment, allowing you to browse a user's public ledger pins.
Cyberpunk HUD: A high-fidelity interface providing real-time feedback on bandwidth, sync status, and active identity "glow" intensity.
Mnemonic Security: Built-in flow for generating and backing up 12-word recovery phrases for every new identity created on the grid.
🛠️ Technical Stack
Engine: React Three Fiber & Three.js for the 3D world.
Intelligence: Google Gemini API for procedurally generating user bios, space descriptions, and pinned content.
UI/UX: Tailwind CSS and Lucide React for the cyberpunk HUD overlay.
Protocols: Modeled after W3C Decentralized Identifiers (DIDs) and conceptual IPFS pinning.
🚀 Getting Started
Simply open the application to be dropped into GRID_SEC_01.
Move: W A S D
Look: Mouse (Click to lock pointer)
Interact: Double-click spheres to explore spaces
Manage: Use the bottom-left "Identity Ledger" to create and switch between DIDs.
NetSphere is an experimental interface exploring the intersection of spatial computing and decentralized protocols.

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1t1FJtRZ8CrLPjBGBB10aQgTqNEoMQ1uP

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
