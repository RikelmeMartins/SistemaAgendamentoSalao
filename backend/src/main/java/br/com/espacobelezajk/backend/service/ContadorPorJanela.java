package br.com.espacobelezajk.backend.service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

class ContadorPorJanela {

    private record Contagem(int total, Instant inicio) {
    }

    private final Map<String, Contagem> porChave = new ConcurrentHashMap<>();
    private final int maximo;
    private final Duration janela;
    private final Clock relogio;

    ContadorPorJanela(int maximo, Duration janela, Clock relogio) {
        this.maximo = maximo;
        this.janela = janela;
        this.relogio = relogio;
    }

    boolean passouDoLimite(String chave) {
        Instant agora = relogio.instant();
        porChave.values().removeIf(c -> !agora.isBefore(c.inicio().plus(janela)));

        Contagem atual = porChave.merge(chave, new Contagem(1, agora),
                (anterior, nova) -> new Contagem(anterior.total() + 1, anterior.inicio()));

        return atual.total() > maximo;
    }

    void limpar(String chave) {
        porChave.remove(chave);
    }
}