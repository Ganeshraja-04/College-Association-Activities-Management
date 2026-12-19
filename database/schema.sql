CREATE DATABASE IF NOT EXISTS department_association_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE department_association_db;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS event_photos;
DROP TABLE IF EXISTS event_finance;
DROP TABLE IF EXISTS announcements;
DROP TABLE IF EXISTS events;
DROP TABLE IF EXISTS members;
DROP TABLE IF EXISTS academic_years;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE users (
    user_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(50) NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(120) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ADMIN', 'STUDENT', 'ASSOCIATION_MEMBER', 'TREASURER') NOT NULL DEFAULT 'STUDENT',
    status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
    position VARCHAR(80) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE academic_years (
    year_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    academic_year VARCHAR(20) NOT NULL UNIQUE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_academic_year_dates CHECK (end_date > start_date)
) ENGINE=InnoDB;

CREATE TABLE members (
    member_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    year_id INT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    roll_number VARCHAR(30) NOT NULL,
    batch VARCHAR(30) NOT NULL,
    position VARCHAR(80) NOT NULL,
    photo_url VARCHAR(500) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_member_year_roll (year_id, roll_number),
    CONSTRAINT fk_members_year
        FOREIGN KEY (year_id) REFERENCES academic_years(year_id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE events (
    event_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    year_id INT UNSIGNED NOT NULL,
    title VARCHAR(150) NOT NULL,
    event_category ENUM('MAJOR', 'MINOR') NULL,
    event_type VARCHAR(50) NULL,
    description TEXT NULL,
    event_date DATETIME NOT NULL,
    venue VARCHAR(150) NOT NULL,
    guest_name VARCHAR(120) NULL,
    guest_designation VARCHAR(120) NULL,
    guest_organization VARCHAR(150) NULL,
    topic VARCHAR(200) NULL,
    topic_description TEXT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED') NOT NULL DEFAULT 'APPROVED',
    rejection_reason TEXT NULL,
    created_by INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_events_year
        FOREIGN KEY (year_id) REFERENCES academic_years(year_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_events_creator
        FOREIGN KEY (created_by) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_events_year (year_id),
    INDEX idx_events_date (event_date),
    INDEX idx_events_status (status),
    INDEX idx_events_category (event_category),
    INDEX idx_events_type (event_type)
) ENGINE=InnoDB;

CREATE TABLE announcements (
    announcement_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    year_id INT UNSIGNED NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    created_by INT UNSIGNED NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_announcements_year
        FOREIGN KEY (year_id) REFERENCES academic_years(year_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_announcements_creator
        FOREIGN KEY (created_by) REFERENCES users(user_id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    INDEX idx_announcements_year (year_id)
) ENGINE=InnoDB;

CREATE TABLE event_photos (
    photo_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL,
    photo_url VARCHAR(500) NOT NULL,
    caption VARCHAR(200) NULL,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_photos_event
        FOREIGN KEY (event_id) REFERENCES events(event_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    INDEX idx_event_photos_event (event_id)
) ENGINE=InnoDB;

CREATE TABLE event_finance (
    finance_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    event_id INT UNSIGNED NOT NULL UNIQUE,
    budget DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    contribution DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    expenditure DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    notes VARCHAR(500) NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_finance_event
        FOREIGN KEY (event_id) REFERENCES events(event_id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_event_finance_values CHECK (
        budget >= 0 AND contribution >= 0 AND expenditure >= 0
    )
) ENGINE=InnoDB;

-- Initial sample academic years.
INSERT INTO academic_years (academic_year, start_date, end_date) VALUES
('2025-2026', '2025-06-01', '2026-05-31'),
('2026-2027', '2026-06-01', '2027-05-31'),
('2027-2028', '2027-06-01', '2028-05-31');


-- Seed Users for all 4 roles
INSERT INTO users (name, username, email, password_hash, role) VALUES
('Department Admin', 'admin', 'admin@dept.edu', '$2b$10$LhDjMwJ6i7Eyzcn2pmBNkeQkYKtRR37Mj/iwGQiMCfRbOMUGM8bjO', 'ADMIN'),
('Association Member', 'member', 'member@dept.edu', '$2b$10$C4DlQOENZ8eTd17RycoL8O141OnvGwdWna3EtP9vmt8fwDphmfeAW', 'ASSOCIATION_MEMBER'),
('Student User', 'student', 'student@dept.edu', '$2b$10$qPv/1kmWNYHhx4SDqB8QFu42gjiSUoYOu8APBq/Cy95asSRxC95yG', 'STUDENT'),
('Treasurer User', 'treasurer', 'treasurer@dept.edu', '$2b$10$T.ggJjlq.TcirfgWzWLwHudeisiEDjFUEkbxnkc.vX9I2KTx5jpLS', 'TREASURER');

