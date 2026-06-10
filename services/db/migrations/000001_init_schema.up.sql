CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    telegram VARCHAR(255) NOT NULL,
    wallet_info VARCHAR(255) DEFAULT '',
    balance DECIMAL(15, 2) DEFAULT 0.00,
    verified BOOLEAN DEFAULT FALSE,
    avatar_url VARCHAR(500) DEFAULT '',
    gender VARCHAR(50) DEFAULT '',
    dob VARCHAR(50) DEFAULT '',
    phone VARCHAR(50) DEFAULT '',
    specialization VARCHAR(50) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS social_networks (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    platform VARCHAR(50) NOT NULL,
    username VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, platform)
);

CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY,
    brand_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    budget_limit DECIMAL(15, 2) NOT NULL,
    budget_current DECIMAL(15, 2) DEFAULT 0.00,
    rate VARCHAR(100) NOT NULL,
    platforms VARCHAR(50)[] NOT NULL,
    cover_url VARCHAR(500) DEFAULT '',
    requirements TEXT[] DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS submissions (
    id UUID PRIMARY KEY,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
    creator_id UUID REFERENCES users(id) ON DELETE CASCADE,
    video_url VARCHAR(500) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    views_count INT DEFAULT 0,
    payout_amount DECIMAL(15, 2) DEFAULT 0.00,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_submissions_campaign_id ON submissions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_submissions_creator_id ON submissions(creator_id);

-- Seed default brands
INSERT INTO users (id, email, password_hash, role, name, telegram, verified, avatar_url)
VALUES 
('11111111-1111-1111-1111-111111111111', 'brand1@contentup.io', '$2a$10$2l1ZJ2.X3yKz6T498WvE1.Ww1w2w3w4w5w6w7w8w9w0w1w2w3w4w5', 'brand', 'TripRank', '@triprank', FALSE, 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop'),
('22222222-2222-2222-2222-222222222222', 'brand2@contentup.io', '$2a$10$2l1ZJ2.X3yKz6T498WvE1.Ww1w2w3w4w5w6w7w8w9w0w1w2w3w4w5', 'brand', 'Polymarket Official', '@polymarket', TRUE, 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=80&h=80&fit=crop'),
('33333333-3333-3333-3333-333333333333', 'brand3@contentup.io', '$2a$10$2l1ZJ2.X3yKz6T498WvE1.Ww1w2w3w4w5w6w7w8w9w0w1w2w3w4w5', 'brand', 'Yomi Denzel', '@yomidenzel', TRUE, 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop'),
('44444444-4444-4444-4444-444444444444', 'brand4@contentup.io', '$2a$10$2l1ZJ2.X3yKz6T498WvE1.Ww1w2w3w4w5w6w7w8w9w0w1w2w3w4w5', 'brand', 'Boxabl Official', '@boxabl', TRUE, 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=80&h=80&fit=crop'),
('55555555-5555-5555-5555-555555555555', 'brand5@contentup.io', '$2a$10$2l1ZJ2.X3yKz6T498WvE1.Ww1w2w3w4w5w6w7w8w9w0w1w2w3w4w5', 'brand', 'Call of Duty Reveal', '@activision', TRUE, 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=80&h=80&fit=crop')
ON CONFLICT (id) DO NOTHING;

-- Seed default campaigns
INSERT INTO campaigns (id, brand_id, title, description, category, status, budget_limit, budget_current, rate, platforms, cover_url, requirements)
VALUES
('00000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'TripRank UGC Challenge', 'Создавайте захватывающие видеоролики о путешествиях и приключениях с помощью платформы TripRank. Фокусируйтесь на интересных фактах и красивых локациях.', 'gaming', 'active', 222752.00, 222118.00, '$0.50/1K', ARRAY['youtube', 'tiktok', 'instagram'], 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&h=400&fit=crop', ARRAY['Минимум 15 секунд', 'Использовать официальный звук', 'Добавить ссылку на TripRank в описании']),
('00000000-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'Polymarket Official Clipping', 'Делайте нарезки лучших моментов и прогнозов с платформы ставок Polymarket. Акцент на крупных выигрышах и неожиданных исходах.', 'finance', 'active', 240100.00, 208975.00, '$1.50/1K', ARRAY['tiktok', 'youtube'], 'https://images.unsplash.com/photo-1639762681485-074b7f938ba0?w=600&h=400&fit=crop', ARRAY['Высокое разрешение (1080p)', 'Субтитры обязательны', 'Хэштег #polymarket']),
('00000000-0000-0000-0000-000000000003', '33333333-3333-3333-3333-333333333333', 'Yomi Denzel Clipping - 1$ par 1000 vues', 'Нарезка лучших моментов из выступлений и интервью известного предпринимателя Yomi Denzel. Темы: дропшиппинг, мотивация, бизнес.', 'clipping', 'active', 143000.00, 137223.00, '$1/1K', ARRAY['tiktok', 'youtube'], 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=400&fit=crop', ARRAY['Качественный монтаж', 'Динамичная музыка на фоне', 'Ссылка на курс в био']),
('00000000-0000-0000-0000-000000000004', '44444444-4444-4444-4444-444444444444', 'Boxabl Official Clipping', 'Создавайте контент о модульных домах Boxabl. Показывайте процесс сборки, обзоры интерьера и преимущества складных домов.', 'product', 'active', 150000.00, 77868.00, '$1.50/1K', ARRAY['youtube', 'tiktok', 'instagram'], 'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=600&h=400&fit=crop', ARRAY['Использовать оригинальные кадры Boxabl', 'Фокус на скорости сборки (1 час)', 'Упоминание цены']),
('00000000-0000-0000-0000-000000000005', '55555555-5555-5555-5555-555555555555', 'Call of Duty - Modern Warfare 4 Reveal', 'Создавайте нарезки и хайлайты из официального трейлера Call of Duty: Modern Warfare 4. Добавляйте свои комментарии или музыкальные вставки.', 'gaming', 'active', 150000.00, 74180.00, '$1.50/1K', ARRAY['youtube', 'tiktok', 'instagram'], 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?w=600&h=400&fit=crop', ARRAY['Высокий темп нарезки', 'Без спойлеров сюжета', 'Разрешение 9:16'])
ON CONFLICT (id) DO NOTHING;
