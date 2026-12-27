package br.com.espacobelezajk.backend.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.server.ResponseStatusException;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class LimiteAgendamentoServiceTest {

    private static final Instant INICIO = Instant.parse("2026-01-01T12:00:00Z");

    private final Clock relogio = mock(Clock.class);
    private final LimiteAgendamentoService limite = new LimiteAgendamentoService(relogio);

    @BeforeEach
    void preparar() {
        when(relogio.instant()).thenReturn(INICIO);
    }

    @Test
    void bloqueiaOQuartoAgendamentoDoMesmoTelefone() {
        for (int i = 0; i < 3; i++) {
            limite.registrar("10.0.0." + i, "11987654321");
        }

        assertThrows(ResponseStatusException.class,
                () -> limite.registrar("10.0.0.9", "11987654321"));
    }

    @Test
    void bloqueiaODecimoPrimeiroAgendamentoDoMesmoIp() {
        agendarDezVezesNoMesmoIp();

        assertThrows(ResponseStatusException.class,
                () -> limite.registrar("10.0.0.1", "11900000099"));
    }

    @Test
    void naoBloqueiaOutraPessoa() {
        agendarDezVezesNoMesmoIp();

        assertDoesNotThrow(() -> limite.registrar("10.0.0.2", "11900000099"));
    }

    @Test
    void liberaOIpDepoisDeUmaHora() {
        agendarDezVezesNoMesmoIp();
        when(relogio.instant()).thenReturn(INICIO.plus(Duration.ofHours(1)));

        assertDoesNotThrow(() -> limite.registrar("10.0.0.1", "11900000099"));
    }

    private void agendarDezVezesNoMesmoIp() {
        for (int i = 0; i < 10; i++) {
            limite.registrar("10.0.0.1", "1190000000" + i);
        }
    }
}