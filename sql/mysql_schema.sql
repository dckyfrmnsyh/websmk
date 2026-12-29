-- CreateTable
CREATE TABLE `articles` (
    `id` VARCHAR(64) NOT NULL,
    `category` VARCHAR(100) NOT NULL,
    `date` VARCHAR(100) NOT NULL,
    `title` TEXT NOT NULL,
    `summary` TEXT NOT NULL,
    `content` LONGTEXT NOT NULL,
    `image_url` TEXT NULL,
    `views` INTEGER NOT NULL DEFAULT 0,
    `likes` INTEGER NOT NULL DEFAULT 0,
    `status` VARCHAR(20) NOT NULL DEFAULT 'published',
    `published_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `custom_fields` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `articles_created_at_idx`(`created_at`),
    INDEX `articles_status_published_at_idx`(`status`, `published_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `article_likes` (
    `id` VARCHAR(64) NOT NULL,
    `article_id` VARCHAR(64) NOT NULL,
    `device_id` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `article_likes_article_id_idx`(`article_id`),
    UNIQUE INDEX `article_likes_article_id_device_id_key`(`article_id`, `device_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `programs` (
    `id` VARCHAR(64) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `slug` VARCHAR(255) NOT NULL,
    `tagline` TEXT NOT NULL,
    `desc` TEXT NOT NULL,
    `prospects` JSON NULL,
    `skills` JSON NULL,
    `features` JSON NULL,
    `color` VARCHAR(50) NULL,
    `light_bg` VARCHAR(100) NULL,
    `icon_name` VARCHAR(100) NULL,
    `img_url` TEXT NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'published',
    `published_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `custom_fields` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `programs_slug_idx`(`slug`),
    INDEX `programs_status_published_at_idx`(`status`, `published_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `faqs` (
    `id` VARCHAR(64) NOT NULL,
    `q` TEXT NOT NULL,
    `a` LONGTEXT NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `newsletter_subscribers` (
    `id` VARCHAR(64) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `newsletter_subscribers_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `hero_content` (
    `id` VARCHAR(64) NOT NULL,
    `badge_text` TEXT NULL,
    `title_line1` TEXT NULL,
    `title_line2` TEXT NULL,
    `description` TEXT NULL,
    `cta_text` VARCHAR(191) NULL,
    `secondary_cta_text` VARCHAR(191) NULL,
    `accreditation_grade` VARCHAR(191) NULL,
    `accreditation_label` VARCHAR(191) NULL,
    `bg_image_url` TEXT NULL,
    `floating_badges` JSON NULL,
    `system_notice` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `school_profile` (
    `id` VARCHAR(64) NOT NULL,
    `badge_text` TEXT NULL,
    `title` TEXT NULL,
    `paragraphs` JSON NULL,
    `image_url` TEXT NULL,
    `stats` JSON NULL,
    `benefits` JSON NULL,
    `video_profile_url` TEXT NULL,
    `more_info_button_text` VARCHAR(191) NULL,
    `video_button_text` VARCHAR(191) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `spmb_content` (
    `id` VARCHAR(64) NOT NULL,
    `badge_text` TEXT NULL,
    `title` TEXT NULL,
    `target_year` VARCHAR(100) NULL,
    `official_registration_url` TEXT NULL,
    `free_registration_label` TEXT NULL,
    `free_registration_value` TEXT NULL,
    `description` TEXT NULL,
    `schedule_title` TEXT NULL,
    `schedules` JSON NULL,
    `qr_label` TEXT NULL,
    `qr_sublabel` TEXT NULL,
    `qr_value` TEXT NULL,
    `requirements_title` TEXT NULL,
    `requirements_subtitle` TEXT NULL,
    `documents` JSON NULL,
    `check_status_label` TEXT NULL,
    `check_status_notice` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `news_content` (
    `id` VARCHAR(64) NOT NULL,
    `badge_text` TEXT NULL,
    `title` TEXT NULL,
    `description` TEXT NULL,
    `newsletter_title` TEXT NULL,
    `newsletter_description` TEXT NULL,
    `newsletter_placeholder` TEXT NULL,
    `newsletter_cta` TEXT NULL,
    `newsletter_success_message` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_content` (
    `id` VARCHAR(64) NOT NULL,
    `title` TEXT NULL,
    `address` TEXT NULL,
    `phone` TEXT NULL,
    `email` TEXT NULL,
    `socials` JSON NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `site_settings` (
    `id` VARCHAR(64) NOT NULL,
    `key` VARCHAR(191) NOT NULL,
    `value` JSON NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `site_settings_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `menu_items` (
    `id` VARCHAR(64) NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `url` TEXT NOT NULL,
    `icon` VARCHAR(100) NULL,
    `parent_id` VARCHAR(64) NULL,
    `order_index` INTEGER NOT NULL DEFAULT 0,
    `is_visible` BOOLEAN NOT NULL DEFAULT true,
    `open_in_new_tab` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `menu_items_parent_id_idx`(`parent_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `media_assets` (
    `id` VARCHAR(64) NOT NULL,
    `file_name` TEXT NOT NULL,
    `storage_path` TEXT NOT NULL,
    `public_url` TEXT NOT NULL,
    `file_type` VARCHAR(100) NOT NULL,
    `file_size_kb` INTEGER NOT NULL,
    `alt_text` TEXT NULL,
    `uploaded_by` VARCHAR(64) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `page_sections` (
    `id` VARCHAR(64) NOT NULL,
    `section_type` VARCHAR(50) NOT NULL,
    `order_index` INTEGER NOT NULL DEFAULT 0,
    `is_visible` BOOLEAN NOT NULL DEFAULT true,
    `config` JSON NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_roles` (
    `id` VARCHAR(64) NOT NULL,
    `role_name` VARCHAR(100) NOT NULL,
    `description` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `admin_roles_role_name_key`(`role_name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_permissions` (
    `id` VARCHAR(64) NOT NULL,
    `role_id` VARCHAR(64) NOT NULL,
    `resource` VARCHAR(100) NOT NULL,
    `action` VARCHAR(20) NOT NULL,
    `allowed` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `admin_permissions_role_id_resource_action_key`(`role_id`, `resource`, `action`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_users` (
    `id` VARCHAR(64) NOT NULL,
    `user_id` VARCHAR(64) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `full_name` VARCHAR(255) NOT NULL,
    `role_id` VARCHAR(64) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `admin_users_user_id_key`(`user_id`),
    UNIQUE INDEX `admin_users_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `custom_field_definitions` (
    `id` VARCHAR(64) NOT NULL,
    `table_name` VARCHAR(50) NOT NULL,
    `field_key` VARCHAR(100) NOT NULL,
    `label` VARCHAR(255) NOT NULL,
    `field_type` VARCHAR(50) NOT NULL,
    `options` JSON NULL,
    `order_index` INTEGER NOT NULL DEFAULT 0,
    `is_required` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `custom_field_definitions_table_name_field_key_key`(`table_name`, `field_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `article_likes` ADD CONSTRAINT `article_likes_article_id_fkey` FOREIGN KEY (`article_id`) REFERENCES `articles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `menu_items` ADD CONSTRAINT `menu_items_parent_id_fkey` FOREIGN KEY (`parent_id`) REFERENCES `menu_items`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `admin_permissions` ADD CONSTRAINT `admin_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `admin_roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `admin_users` ADD CONSTRAINT `admin_users_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `admin_roles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
