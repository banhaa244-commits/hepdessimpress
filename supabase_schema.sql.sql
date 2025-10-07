-- Tabela de usuários
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    store VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de chamados (tickets)
CREATE TABLE tickets (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'Atolamento de Papel',
        'Falta de Toner/Tinta',
        'Erro de Impressão',
        'Problema de Conexão',
        'Manutenção Preventiva',
        'Outros'
    )),
    priority VARCHAR(20) DEFAULT 'Medium' CHECK (priority IN ('Low', 'Medium', 'High')),
    status VARCHAR(20) DEFAULT 'Open' CHECK (status IN ('Open', 'In Progress', 'Closed')),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    store VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de histórico dos chamados
CREATE TABLE ticket_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    ticket_id UUID NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela de FAQ (Base de Conhecimento)
CREATE TABLE faq (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title VARCHAR(500) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN (
        'Atolamento de Papel',
        'Falta de Toner/Tinta',
        'Erro de Impressão',
        'Problema de Conexão',
        'Manutenção Preventiva',
        'Outros'
    )),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_priority ON tickets(priority);
CREATE INDEX idx_tickets_category ON tickets(category);
CREATE INDEX idx_tickets_user_id ON tickets(user_id);
CREATE INDEX idx_tickets_created_at ON tickets(created_at);
CREATE INDEX idx_ticket_history_ticket_id ON ticket_history(ticket_id);
CREATE INDEX idx_ticket_history_created_at ON ticket_history(created_at);
CREATE INDEX idx_faq_category ON faq(category);

-- Inserir dados iniciais de usuários (senha: 123)
INSERT INTO users (name, username, email, password, role, store) VALUES
('Administrador Simpress', 'admin', 'admin@simpress.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'Sede'),
('Usuário Loja 10', 'user', 'user10@loja.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Loja 10 - Av Paulista'),
('Maria Oliveira', 'maria', 'maria@loja.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'Loja 22 - Shopping A');

-- Inserir dados iniciais de FAQ
INSERT INTO faq (title, content, category) VALUES
('Como resolver o erro "Atolamento de Papel"?', 'Desligue a impressora, abra a tampa e remova o papel atolado com cuidado. Feche e ligue novamente. Se o erro persistir, verifique se há fragmentos de papel no interior.', 'Atolamento de Papel'),
('O que fazer quando o toner acaba?', 'Abra um chamado informando o modelo da impressora. Enquanto isso, verifique se há toner reserva na sua loja.', 'Falta de Toner/Tinta'),
('Impressora não conecta na rede Wi-Fi', 'Verifique se a impressora está no modo Wi-Fi, reinicie o roteador e tente reconectar. Se não funcionar, abra um chamado.', 'Problema de Conexão'),
('Como fazer limpeza básica da impressora?', 'Desligue a impressora, limpe o exterior com pano seco e use ar comprimido para remover poeira do interior. Não use produtos químicos.', 'Manutenção Preventiva'),
('Erro de impressão fantasma', 'Isso geralmente indica que o tambor de imagem precisa ser limpo ou substituído. Abra um chamado para manutenção.', 'Erro de Impressão');

-- Inserir dados iniciais de chamados
INSERT INTO tickets (title, description, category, priority, status, user_id, store) VALUES
('Impressora HP LaserJet 400 travada', 'A impressora HP 400 da seção de RH está dando erro 49. Já reiniciei o sistema e verifiquei os cabos.', 'Atolamento de Papel', 'High', 'Open', (SELECT id FROM users WHERE username = 'user'), 'Loja 10 - Av Paulista'),
('Toner da impressora do estoque acabou', 'O toner da impressora Samsung ML-2165 do estoque acabou. Preciso de um novo com urgência.', 'Falta de Toner/Tinta', 'Medium', 'In Progress', (SELECT id FROM users WHERE username = 'maria'), 'Loja 22 - Shopping A');

-- Inserir histórico para os chamados
INSERT INTO ticket_history (ticket_id, user_id, content) VALUES
((SELECT id FROM tickets LIMIT 1 OFFSET 0), (SELECT id FROM users WHERE username = 'user'), 'Chamado criado.'),
((SELECT id FROM tickets LIMIT 1 OFFSET 1), (SELECT id FROM users WHERE username = 'maria'), 'Chamado criado.'),
((SELECT id FROM tickets LIMIT 1 OFFSET 1), (SELECT id FROM users WHERE username = 'admin'), 'Solicitação de toner enviada para compras.');

-- Habilitar RLS (Row Level Security) - Opcional mas recomendado
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq ENABLE ROW LEVEL security;

-- Políticas de segurança (ajuste conforme necessidade)
CREATE POLICY "Allow all access to users" ON users FOR ALL USING (true);
CREATE POLICY "Allow all access to tickets" ON tickets FOR ALL USING (true);
CREATE POLICY "Allow all access to ticket_history" ON ticket_history FOR ALL USING (true);
CREATE POLICY "Allow all access to faq" ON faq FOR ALL USING (true);