CREATE DATABASE IF NOT EXISTS `menu_match` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;

USE `menu_match`;

CREATE TABLE IF NOT EXISTS `user` (
    `id`         uuid                  NOT NULL,
    `nickname`   varchar(128)          NOT NULL,
    `password`   varchar(256)          NOT NULL,
    `mail`       varchar(128)          NOT NULL,
    `type`       ENUM('user', 'admin') NOT NULL DEFAULT 'user',

    `created_at` timestamp(1)          NOT NULL DEFAULT CURRENT_TIMESTAMP(1),
    `updated_at` timestamp(1)          NOT NULL DEFAULT CURRENT_TIMESTAMP(1),

    PRIMARY KEY (`id`),

    UNIQUE KEY `nickname` (`nickname`),
    UNIQUE KEY `mail`     (`mail`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
