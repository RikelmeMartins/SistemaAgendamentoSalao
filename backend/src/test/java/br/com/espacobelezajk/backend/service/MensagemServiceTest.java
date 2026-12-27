package br.com.espacobelezajk.backend.service;

import br.com.espacobelezajk.backend.entity.Agendamento;
import br.com.espacobelezajk.backend.entity.Mensagem;
import br.com.espacobelezajk.backend.entity.Servico;
import br.com.espacobelezajk.backend.entity.StatusAgendamento;
import br.com.espacobelezajk.backend.entity.StatusMensagem;
import br.com.espacobelezajk.backend.entity.TipoMensagem;
import br.com.espacobelezajk.backend.repository.MensagemRepository;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MensagemServiceTest {

    private static final LocalDateTime VESPERA = LocalDateTime.parse("2099-12-23T20:00");

    private final MensagemRepository repository = mock(MensagemRepository.class);
    private final EnviadorMensagem enviador = mock(EnviadorMensagem.class);
    private final MensagemService service =
            new MensagemService(repository, enviador, "https://salao.exemplo");

    @Test
    void lembreteSaiQuatroHorasAntes() {
        assertEquals(Optional.of(LocalDateTime.parse("2099-12-24T11:00")),
                MensagemService.horaDoLembrete(LocalDateTime.parse("2099-12-24T15:00"), VESPERA));
    }

    @Test
    void lembreteNuncaSaiAntesDasSete() {
        assertEquals(Optional.of(LocalDateTime.parse("2099-12-24T07:00")),
                MensagemService.horaDoLembrete(LocalDateTime.parse("2099-12-24T08:00"), VESPERA));
    }

    @Test
    void semLembreteQuandoAgendaEmCimaDaHora() {
        assertEquals(Optional.empty(), MensagemService.horaDoLembrete(
                LocalDateTime.parse("2099-12-24T15:00"), LocalDateTime.parse("2099-12-24T10:30")));
    }

    @Test
    void enviaComOLinkDoAgendamento() {
        Mensagem mensagem = pendente(LocalDateTime.parse("2099-12-24T15:00"));

        service.enviar(1L);

        String link = "https://salao.exemplo/agendamento/" + mensagem.getAgendamento().getToken();
        verify(enviador).enviar(argThat(m -> m.link().equals(link) && m.hora().equals("15:00")));
        assertEquals(StatusMensagem.ENVIADA, mensagem.getStatus());
    }

    @Test
    void naoEnviaSeOAgendamentoFoiCancelado() {
        Mensagem mensagem = pendente(LocalDateTime.parse("2099-12-24T15:00"));
        mensagem.getAgendamento().setStatus(StatusAgendamento.CANCELADO);

        service.enviar(1L);

        verify(enviador, never()).enviar(any());
        assertEquals(StatusMensagem.CANCELADA, mensagem.getStatus());
    }

    @Test
    void naoEnviaDepoisQueOHorarioPassou() {
        Mensagem mensagem = pendente(LocalDateTime.parse("2020-12-24T15:00"));

        service.enviar(1L);

        verify(enviador, never()).enviar(any());
        assertEquals(StatusMensagem.CANCELADA, mensagem.getStatus());
    }

    @Test
    void desisteDepoisDeTresFalhas() {
        Mensagem mensagem = pendente(LocalDateTime.parse("2099-12-24T15:00"));
        doThrow(new IllegalStateException("sem conexão")).when(enviador).enviar(any());

        service.enviar(1L);
        service.enviar(1L);
        assertEquals(StatusMensagem.PENDENTE, mensagem.getStatus());

        service.enviar(1L);
        assertEquals(StatusMensagem.FALHOU, mensagem.getStatus());
    }

    private Mensagem pendente(LocalDateTime inicio) {
        Agendamento agendamento = new Agendamento("Maria", "11987654321",
                new Servico("Manicure", 45, new BigDecimal("25.00")), inicio);
        Mensagem mensagem = new Mensagem(agendamento, TipoMensagem.LEMBRETE, inicio.minusHours(4));
        when(repository.travarPendente(1L)).thenReturn(Optional.of(mensagem));
        return mensagem;
    }
}