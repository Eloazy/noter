# Noter (Tauri)

An alternative, lightweight desktop wrapper and WebView client for the Aluno Online student portal, built with Tauri and Vanilla JavaScript.

## Overview

This application acts as an optimized WebView client for the Aluno Online web portal. Leveraging Tauri's Rust-based backend and native OS web renderers, it reduces memory overhead and startup latency compared to standard web browsers while streamlining the user interface.

## Technical Highlights

* **Low Resource Footprint:** Utilizes the operating system's native WebView (WebView2 on Windows, WebKit on macOS/Linux) instead of bundling Chromium, resulting in significantly lower RAM consumption and smaller binary sizes.
* **UI Optimization:** Simplifies the presentation layer and removes redundant visual elements from the upstream web portal for faster navigation.
* **Rust Core:** Backed by Rust for native window management, system-level integration, and memory safety.

## Tech Stack

* **Framework:** Tauri
* **Backend:** Rust
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)

## Prerequisites

Ensure the following tools and dependencies are configured on your machine before building:

* **Node.js** (LTS version)
* **Rust** (`rustc` and `cargo` via `rustup`)
* **OS-Specific Dependencies:** C++ build tools and WebView libraries as specified in the [Tauri Prerequisites Guide](https://tauri.app/start/prerequisites/).

## Installation & Development

1. **Clone the repository:**
   ```bash
   git clone [https://github.com/your-username/your-repository.git](https://github.com/your-username/your-repository.git)
   cd your-repository