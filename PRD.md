# Product Requirements Document (PRD)

## 1. Project Overview
**Project Name:** SMK Negeri 1 Tana Tidung Web Portal
**Platform:** Web Application (Responsive Desktop & Mobile)
**Tech Stack:** React, TypeScript, Vite, Tailwind CSS, Supabase (PostgreSQL, Auth, Storage), Lucide React, Framer Motion.
**Objective:** To build a modern, high-performance, and fully dynamic school portal for SMK Negeri 1 Tana Tidung that serves prospective students, current students, parents, and the general public, while providing a powerful, granular, and flexible Content Management System (CMS) for school administrators.

## 2. Target Audience
1. **Prospective Students & Parents:** Seeking information about the school, programs, and admission (SPMB) process.
2. **Current Students & Alumni:** Looking for the latest news, articles, and announcements.
3. **General Public & Industry Partners:** Exploring school profile, achievements, and contact information.
4. **School Administrators (Admins):** Updating portal structure, menus, sections, content, and metadata through a secure workspace.

## 3. Core Features & Capabilities

### 3.1 Public-Facing Portal (Frontend)
The public site is a responsive Single Page Application (SPA) designed with professional typography, generous spacing, high color contrast, and seamless transitions.

- **Dynamic Navigation & Header:** Sticky header with a dynamic navigation menu. Supports multi-level submenus (e.g., Profil Sekolah dropdown containing Profil Umum and Visi & Misi), custom order indexes, dynamic icons, and smart CTAs.
- **Dynamic Page Builder Layout (Beranda):** The home page is rendered dynamically according to the structure, visibility, order, and configurations specified in the database. Sections include Hero, Profile, Programs, SPMB, News, FAQ, Newsletter, and Custom HTML.
- **Hero Section:** High-impact banner area with dynamic headings, accent gradients, descriptive copy, and dual CTA buttons.
- **Profil Sekolah & Visi Misi:** Showcases the school's identity, key statistics, and core culture values.
- **Program Keahlian (Majors):** Detailed showcase of academic majors (e.g., DKV, Manajemen Perkantoran, Agribisnis, Bisnis Digital) with descriptions, prospects, interactive detailed modals, and custom icons.
- **SPMB (Seleksi Penerimaan Murid Baru):** Comprehensive landing page for student admissions, registration requirements, interactive phase timetables, QR code scans, and direct links to the official provincial PPDB portal.
- **Berita & Artikel (News & Articles):** A news blog with search capability, categorization, reading duration metrics, dynamic "Like" interaction tracking, and detailed reading modals.
- **FAQ (Frequently Asked Questions):** Collapsible interactive accordion section to resolve common administrative or academic questions.
- **Newsletter Subscription:** Interactive form validating email inputs to build subscriber newsletters.
- **Custom HTML Section:** Allows administrators to insert custom embed codes, widgets, maps, or announcement banners directly into the landing page flow.

### 3.2 Content Management System (Admin Workspace)
A highly customizable administrative workspace featuring secure role-based operations and real-time database synchronization.

- **Supabase Authentication:** Secure email/password login flow with route guards for all admin subpages.
- **Page Builder Interface:** Manage the order, visibility toggles, and metadata configurations for all homepage layout sections.
- **Dynamic Navigation Menu Builder:** Add, edit, or delete nested menu items, set order indexes, pair with Lucide icons, and control visibility.
- **Media Assets Library:** Direct drag-and-drop files uploader integrated with Supabase Storage. File cards track sizes, types, and allow one-click copyable public URLs.
- **Dynamic Custom Fields Manager:** Add user-defined extra metadata fields to Program or Article schemas (e.g., text, textarea, select lists, booleans, or numbers) dynamically rendered on admin editing forms and saved inside JSONB columns.
- **Granular Role-Based Access Control (RBAC):** Restrict system actions (Create, Read, Update, Delete) dynamically based on mapped permissions for administrative roles (`super_admin` or `content_editor`).
- **Core Content Management (CRUD):** Complete forms to manage Programs, Articles, FAQs, and Contact configurations with feedback toast notifications.

## 4. Technical Architecture

### 4.1 Frontend Layer
- **Framework:** React 19 / Vite.
- **Styling & Theme:** Tailwind CSS. Primary professional deep navy/blue (`#003B8E`, `#00112C`), accents of golden yellow (`#FFD43B`, `#FF8A00`) and fresh green/purple depending on program context.
- **Iconography:** Lucide React for modern vector icons.
- **Animations:** Framer Motion (`motion`) for smooth layout entrances and responsive page/tab transitions.

### 4.2 Backend & Data Layer
- **Database:** Supabase PostgreSQL.
- **Storage:** Supabase Storage (`media` public bucket) for direct asset uploads.
- **Data Hooks:** Custom React hooks fetching and synchronizing data via `@supabase/supabase-js` API.
- **Security (RLS & Functions):** Row Level Security policies paired with an in-database permission checking engine.
  - Public readers have `SELECT` access to visible contents.
  - Authorized admin roles bypass or match granular actions checked via the `public.has_permission(req_resource, req_action)` database function.

### 4.3 Database Schema (Key Tables)
1. `page_sections`: Dynamic homepage ordering and configuration (`id`, `section_type`, `order_index`, `is_visible`, `config` [JSONB]).
2. `menu_items`: Recursive menu hierarchy (`id`, `label`, `url`, `icon`, `parent_id` [references self], `order_index`, `is_visible`, `open_in_new_tab`).
3. `media_assets`: Metadata of uploaded assets (`id`, `file_name`, `storage_path`, `public_url`, `file_type`, `file_size_kb`, `uploaded_by`).
4. `admin_roles`: Role definitions (`id`, `role_name`, `description`).
5. `admin_permissions`: Resource permissions (`id`, `role_id`, `resource`, `action`, `allowed`).
6. `admin_users`: User-to-role mappings (`id`, `user_id`, `role_id`, `full_name`).
7. `custom_field_definitions`: Field schema metadata (`id`, `table_name`, `field_key`, `label`, `field_type`, `options` [JSONB], `order_index`, `is_required`).
8. `programs`: School majors (`id`, `name`, `slug`, `tagline`, `desc`, `prospects`, `skills`, `features`, `color`, `icon`, `custom_fields` [JSONB]).
9. `articles`: Portal posts (`id`, `title`, `summary`, `content`, `image_url`, `date`, `read_time`, `custom_fields` [JSONB], `likes`).
10. `faqs`: Accordion data (`id`, `q`, `a`).
11. `newsletter_subs`: Email list (`id`, `email`, `created_at`).

## 5. UI/UX Guidelines
- **Responsive Fluidity:** Adaptive desktop containers (`w-full max-w-7xl mx-auto`) resizing cleanly down to mobile-friendly touch targets (min-height `44px`).
- **Visual Micro-interactions:** Staggered card entry animations, hover states (slight scaling up, overlay shadow gradients), and glassmorphism cards with backdrop blur overlays.
- **Status & Navigation Clarity:** Clean indicators (loading spinners, custom empty states) and descriptive toasts tracking successful CRUD actions.

## 6. Future Enhancements (Phase 3)
- **Rich Text Content Editor:** Integration of a full WYSIWYG text editor (e.g., TipTap or Quill) for the `Manage Articles` content fields.
- **Analytics Dashboard:** Visual tracking of visitor interactions, news reads, and popular academic program inquiries using D3 or Recharts.
- **Multilingual Localization:** Simple language toggles (Indonesian / English) using structured resource dictionaries.
- **Schedules Calendar & Event Planner:** Interactive monthly calendar view for prospective and current students tracking school schedules.

## 7. Operational Requirements
- **Environment Variables:**
  - `VITE_SUPABASE_URL`: API gateway endpoint.
  - `VITE_SUPABASE_ANON_KEY`: Public anonymous API key for client operations.
