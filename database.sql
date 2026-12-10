CREATE DATABASE IF NOT EXISTS head_accounting
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE head_accounting;

CREATE TABLE IF NOT EXISTS applications (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    business_name VARCHAR(150) NOT NULL,
    contact_name VARCHAR(150) NOT NULL,
    business_number CHAR(10) NOT NULL,
    vat_status ENUM('yes', 'no', 'unknown') NOT NULL,
    business_type ENUM('bi-small', 'bi-large', 'shpk-small', 'shpk-large') NOT NULL,
    service VARCHAR(60) NOT NULL,
    email VARCHAR(254) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    message TEXT NULL,
    estimated_price_eur SMALLINT UNSIGNED NULL,
    consent TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    INDEX idx_applications_created_at (created_at),
    INDEX idx_applications_business_number (business_number)
) ENGINE=InnoDB
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
