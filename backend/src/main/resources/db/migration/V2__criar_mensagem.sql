CREATE TABLE mensagem (
    id              BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    agendamento_id  BIGINT      NOT NULL REFERENCES agendamento (id),
    tipo            VARCHAR(20) NOT NULL CHECK (tipo IN ('CONFIRMACAO', 'LEMBRETE')),
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDENTE'
        CHECK (status IN ('PENDENTE', 'ENVIADA', 'FALHOU', 'CANCELADA')),
    enviar_em       TIMESTAMP   NOT NULL,
    enviada_em      TIMESTAMP,
    tentativas      INTEGER     NOT NULL DEFAULT 0
);

CREATE INDEX idx_mensagem_pendente    ON mensagem (enviar_em) WHERE status = 'PENDENTE';
CREATE INDEX idx_mensagem_agendamento ON mensagem (agendamento_id);