-- schema + sample data for welfare dashboard

-- create database and switch to it
CREATE DATABASE IF NOT EXISTS welfare;
USE welfare;

-- drop if exists (safe for repeated imports)
DROP TABLE IF EXISTS scheme_metrics;
DROP TABLE IF EXISTS districts;
DROP TABLE IF EXISTS states;
DROP TABLE IF EXISTS schemes;

-- create tables
CREATE TABLE states (
  id INT AUTO_INCREMENT PRIMARY KEY,
  state_name VARCHAR(100) NOT NULL
);

CREATE TABLE districts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  district_name VARCHAR(100) NOT NULL,
  state_id INT NOT NULL,
  FOREIGN KEY (state_id) REFERENCES states(id) ON DELETE CASCADE
);

CREATE TABLE schemes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_name VARCHAR(150) NOT NULL,
  ministry VARCHAR(150) NOT NULL,
  description TEXT
);

CREATE TABLE scheme_metrics (
  id INT AUTO_INCREMENT PRIMARY KEY,
  scheme_id INT NOT NULL,
  district_id INT NOT NULL,
  date DATE NOT NULL,
  beneficiaries INT DEFAULT 0,
  funds_allocated DECIMAL(15,2) DEFAULT 0,
  funds_used DECIMAL(15,2) DEFAULT 0,
  completion_rate DECIMAL(5,2) DEFAULT 0,
  FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE,
  FOREIGN KEY (district_id) REFERENCES districts(id) ON DELETE CASCADE
);

-- insert sample data
INSERT INTO states (state_name) VALUES ('India'), ('Tamil Nadu');

INSERT INTO districts (district_name, state_id) VALUES
('Chennai', (SELECT id FROM states WHERE state_name='Tamil Nadu')),
('Coimbatore', (SELECT id FROM states WHERE state_name='Tamil Nadu'));

INSERT INTO schemes (scheme_name, ministry, description) VALUES
('Health for All', 'Health Ministry', 'Health outreach programme'),
('Education Boost', 'Human Resource Development', 'Improve schools');

INSERT INTO scheme_metrics (scheme_id, district_id, date, beneficiaries, funds_allocated, funds_used, completion_rate) VALUES
((SELECT id FROM schemes WHERE scheme_name='Health for All'), (SELECT id FROM districts WHERE district_name='Chennai'), '2025-01-15', 1200, 500000, 450000, 90),
((SELECT id FROM schemes WHERE scheme_name='Health for All'), (SELECT id FROM districts WHERE district_name='Coimbatore'), '2025-01-20', 800, 300000, 270000, 90),
((SELECT id FROM schemes WHERE scheme_name='Education Boost'), (SELECT id FROM districts WHERE district_name='Chennai'), '2025-02-10', 1500, 600000, 540000, 90);
