CREATE TABLE readings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id BIGINT NOT NULL,

    reading_date DATE NOT NULL,

    slot VARCHAR(30) NOT NULL,

    value INTEGER NOT NULL,

    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT readings_user_fk
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT readings_valid_slot
        CHECK (
            slot IN (
                'MORNING',
                'AFTER_BREAKFAST',
                'AFTER_LUNCH',
                'AFTER_DINNER'
            )
        ),

    CONSTRAINT readings_valid_value
        CHECK (value BETWEEN 40 AND 600),

    CONSTRAINT readings_unique_user_date_slot
        UNIQUE (user_id, reading_date, slot)
);
