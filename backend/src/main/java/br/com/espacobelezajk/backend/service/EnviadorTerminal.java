package br.com.espacobelezajk.backend.service;

import br.com.espacobelezajk.backend.dto.MensagemCliente;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

@Component
public class EnviadorTerminal implements EnviadorMensagem {

    private static final Logger log = LoggerFactory.getLogger(EnviadorTerminal.class);

    @Override
    public void enviar(MensagemCliente m) {
        log.info("[TESTE, nada foi enviado] WhatsApp para {}:\n{}", m.telefone(), texto(m));
    }

    private String texto(MensagemCliente m) {
        return switch (m.tipo()) {
            case CONFIRMACAO -> """
                    Olá, %s! Seu horário no Espaço de Beleza JK está confirmado.
                    %s: %s, às %s.
                    Para remarcar ou cancelar, até 3 horas antes: %s"""
                    .formatted(m.nome(), m.servico(), m.dia(), m.hora(), m.link());
            case LEMBRETE -> """
                    Olá, %s! Passando para lembrar do seu horário hoje no Espaço de Beleza JK.
                    %s: %s, às %s.
                    Veja os detalhes: %s"""
                    .formatted(m.nome(), m.servico(), m.dia(), m.hora(), m.link());
        };
    }
}