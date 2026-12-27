package br.com.espacobelezajk.backend.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;

@Service
public class LimiteLoginService {

    private final ContadorPorJanela porIp;

    @Autowired
    public LimiteLoginService() {
        this(Clock.systemUTC());
    }

    LimiteLoginService(Clock relogio) {
        this.porIp = new ContadorPorJanela(5, Duration.ofMinutes(15), relogio);
    }

    public void registrarTentativa(String ip) {
        if (porIp.passouDoLimite(ip)) {
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas tentativas. Aguarde 15 minutos e tente de novo.");
        }
    }

    public void limpar(String ip) {
        porIp.limpar(ip);
    }
}