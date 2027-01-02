package br.com.espacobelezajk.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.concurrent.TimeUnit;

@Component
public class EnvioDeMensagens {

    private static final Logger log = LoggerFactory.getLogger(EnvioDeMensagens.class);

    private final MensagemService mensagemService;

    public EnvioDeMensagens(MensagemService mensagemService) {
        this.mensagemService = mensagemService;
    }

    @Scheduled(initialDelay = 10, fixedDelay = 30, timeUnit = TimeUnit.SECONDS)
    public void enviarPendentes() {
        for (Long id : mensagemService.idsParaEnviar()) {
            try {
                mensagemService.enviar(id);
            } catch (RuntimeException e) {
                log.error("Erro ao processar a mensagem {}.", id, e);
            }
        }
    }
}
