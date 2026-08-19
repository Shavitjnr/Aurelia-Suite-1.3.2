# 🏆 Final Combined Application: Exp 2 + Exp 3 + Performance Suite

Welcome to the **Final Combined Application** (`e:\5th sem\full-stack2\final`)! 🚀
This project merges everything from **Experiment 2**, **Experiment 3**, and **Integrated Performance Engine** into a single, cohesive, production-grade Web Application!

---

## 🌟 Combined Features Overview

### 1. 🎟️ Exp 3: Stateless JWT Auth & Role-Based Access Control (RBAC)
- **Base64URL Token Encoder & Decoder**: Uses `TextEncoder` & `TextDecoder` to handle non-Latin characters and emojis (`👑`, `✍️`, `👀`) with zero `btoa` range errors.
- **Client Storage Choice**: Toggle between `localStorage` (Home Storage 🏠) and `sessionStorage` (Tab Session 🎒).
- **Three Core User Roles**:
  - 👑 **Admin (`admin@system.com`)**: System governance, view all posts, **DELETE ANY post system-wide**. Admins **cannot create or edit posts**.
  - ✍️ **Editor (`editor@system.com`)**: Create, edit, auto-save, schedule, and publish **ONLY THEIR OWN posts** (`⭐ Your Post` tag). Non-owned posts display a lock icon 🔒.
  - 👀 **Viewer (`viewer@system.com`)**: Read-only guest mode across calendar and posts.
- **Live JWT Inspector Modal**: Live breakdown of Header, Payload claims, Base64URL Signature, TTL timer, and Bearer header simulator.

### 2. 📝 Exp 2: Post Manager, Media Uploads & Character Limit Tracker
- **Multi-Platform Targets**: Facebook, Twitter (X), LinkedIn, Instagram, Medium, and Dev.to.
- **Dynamic Character Counter & Progress Bar**: Real-time progress bar tracking character limits per platform (e.g. 280 for Twitter/X).
- **Platform Media Validation (`validatePlatformMedia`)**: Checks allowed attachment types (images vs videos) and max file count per platform.
- **1.5-Second Live Auto-Save**: Automatically saves draft changes as Editors type.

### 3. 📅 Exp 3 + Exp 2: Interactive Content Calendar
- **3 View Modes**: Toggle between **Month**, **Week**, and **Day** calendar views.
- **HTML5 Drag-and-Drop Scheduling**: Drag post cards to new future days/time slots with glowing drop targets and instant state/storage sync.
- **Past Date Protection**: Blocks scheduling or rescheduling posts in past dates/times.

### 4. ⚡ Integrated Performance Optimization Engine
- **`useMemo` & `useCallback` Search Profiling**: Real-time search filtering across post titles, contents, categories, and authors.
- **Live Latency Badge**: Displays real-time search latency measurement: `⚡ Search Latency: 0.12ms (useMemo)`.

---

## 🚦 Route Structure

| Route | Icon | Description | Protection Level |
| :--- | :--- | :--- | :--- |
| `/login` | 🔑 | Authentication Portal with 1-Click Role Logins | Public |
| `/dashboard` | 📊 | Main Overview, JWT Claims & System Privilege Summary | Logged-In Users |
| `/calendar` | 📅 | Content Calendar & Drag-and-Drop Scheduling | Logged-In Users (Read-only for Viewers & Admins) |
| `/editor` | ✍️ | Multi-Platform Post Composer & Draft Repository | Editor Only (Admin Delete/Moderate Only) |
| `/admin` | 👑 | System Security Log & User Role Assignment | Admin Only 🔒 |
| `/403` | 🛡️ | Access Denied Security Guard Page | System Guard |

---

## 🚀 How to Run the Application

1. Navigate to the `final` directory:
   ```bash
   cd "e:\5th sem\full-stack2\final"
   ```
2. Start the Vite development server:
   ```bash
   npm run dev
   ```
3. Open **`http://localhost:3000`** in your browser!

---

## 🧪 Try These Tests!

1. **Test Admin Moderation & Deletion**:
   - Log in as **Admin** (`admin@system.com`).
   - Go to `/editor` or `/calendar` -> Notice creation/editing forms are disabled, but you can click the red **Delete** button to remove ANY post system-wide!
2. **Test Editor Ownership & Publishing**:
   - Log in as **Editor** (`editor@system.com`).
   - Go to `/editor` -> Create, auto-save, and publish your own posts! Notice non-owned posts display a **Lock icon 🔒**.
3. **Test Drag-and-Drop Calendar**:
   - Go to `/calendar` -> Drag a post card to another future day -> Watch it update publication date instantly!
