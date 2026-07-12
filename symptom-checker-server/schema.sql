-- Create the database (Run this first, then connect to it)
-- CREATE DATABASE symptom_checker_db;

-- Connect to symptom_checker_db before running the below:

CREATE TABLE IF NOT EXISTS patient_history (
    id SERIAL PRIMARY KEY,
    patient_identifier VARCHAR(255) NOT NULL,
    duration VARCHAR(50),
    symptoms JSONB NOT NULL,
    top_disease_match VARCHAR(255),
    match_score DECIMAL(5, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
