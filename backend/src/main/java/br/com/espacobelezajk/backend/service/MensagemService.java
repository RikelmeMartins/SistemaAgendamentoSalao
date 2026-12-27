package br.com.espacobelezajk.backend.service;

import br.com.espacobelezajk.backend.dto.MensagemCliente;
import br.com.espacobelezajk.backend.entity.Agendamento;
import br.com.espacobelezajk.backend.entity.Mensagem;
import br.com.espacobelezajk.backend.entity.StatusAgendamento;
import br.com.espacobelezajk.backend.entity.TipoMensagem;
import br.com.espacobelezajk.backend.repository.MensagemRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;

@Service
public class MensagemService {

    private static final Logger log = LoggerFactory.getLogger(MensagemService.class);

    private static final ZoneId ZONA = ZoneId.of("America/Sao_Paulo");
    private static final Duration ANTECEDENCIA_LEMBRETE = Duration.ofHours(4);
    private static final LocalTime LEMBRETE_MAIS_CEDO = LocalTime.of(7, 0);
    private static final Duration INTERVALO_MINIMO = Duration.ofHours(1);

    private final MensagemRepository mensagemRepository;
    private final EnviadorMensagem enviador;
    private final String frontendUrl;

    public MensagemService(MensagemRepository mensagemRepository,
                           EnviadorMensagem enviador,
                           @Value("${app.frontend-url}") String frontendUrl) {
        this.mensagemRepository = mensagemRepository;
        this.enviador = enviador;
        this.frontendUrl = frontendUrl;
    }

    @Transactional
    public void programar(Agendamento agendamento) {
        LocalDateTime agora = LocalDateTime.now(ZONA);
        mensagemRepository.cancelarPendentes(agendamento);
        mensagemRepository.save(new Mensagem(agendamento, TipoMensagem.CONFIRMACAO, agora));
        horaDoLembrete(agendamento.getInicio(), agora).ifPresent(hora ->
                mensagemRepository.save(new Mensagem(agendamento, TipoMensagem.LEMBRETE, hora)));
    }

    @Transactional(readOnly = true)
    public List<Long> idsParaEnviar() {
        return mensagemRepository.buscarIdsParaEnviar(LocalDateTime.now(ZONA));
    }

    @Transactional
    public void enviar(Long id) {
        mensagemRepository.travarPendente(id).ifPresent(this::enviar);
    }

    private void enviar(Mensagem mensagem) {
        LocalDateTime agora = LocalDateTime.now(ZONA);
        Agendamento agendamento = mensagem.getAgendamento();

        if (agendamento.getStatus() != StatusAgendamento.AGENDADO
                || !agendamento.getInicio().isAfter(agora)) {
            mensagem.cancelar();
            return;
        }

        try {
            enviador.enviar(MensagemCliente.de(agendamento, mensagem.getTipo(), frontendUrl));
            mensagem.marcarEnviada(agora);
        } catch (RuntimeException e) {
            mensagem.registrarFalha(agora);
            log.warn("Falha ao enviar a mensagem {} (tentativa {}).",
                    mensagem.getId(), mensagem.getTentativas(), e);
        }
    }

    static Optional<LocalDateTime> horaDoLembrete(LocalDateTime inicio, LocalDateTime agora) {
        LocalDateTime maisCedo = inicio.toLocalDate().atTime(LEMBRETE_MAIS_CEDO);
        LocalDateTime hora = inicio.minus(ANTECEDENCIA_LEMBRETE);
        if (hora.isBefore(maisCedo)) {
            hora = maisCedo;
        }

        boolean antesDoAtendimento = hora.isBefore(inicio);
        boolean longeDaConfirmacao = !hora.isBefore(agora.plus(INTERVALO_MINIMO));
        return antesDoAtendimento && longeDaConfirmacao ? Optional.of(hora) : Optional.empty();
    }
}