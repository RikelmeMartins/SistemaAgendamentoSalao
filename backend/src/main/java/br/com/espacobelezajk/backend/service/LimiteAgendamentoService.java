package br.com.espacobelezajk.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;

@Service
public class LimiteAgendamentoService {

    private final ContadorPorJanela porIp;
    private final ContadorPorJanela porTelefone;

    @Autowired
    public LimiteAgendamentoService() {
        this(Clock.systemUTC());
    }

    LimiteAgendamentoService(Clock relogio) {
        this.porIp = new ContadorPorJanela(10, Duration.ofHours(1), relogio);
        this.porTelefone = new ContadorPorJanela(3, Duration.ofDays(1), relogio);
    }

    public void registrar(String ip, String telefone) {
        if (porIp.passouDoLimite(ip) || porTelefone.passouDoLimite(telefone)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitos agendamentos em pouco tempo. Tente mais tarde ou fale com o salão.");
        }
    }
}