package br.com.espacobelezajk.backend.dto;

import br.com.espacobelezajk.backend.entity.Agendamento;
import br.com.espacobelezajk.backend.entity.TipoMensagem;

import java.time.format.DateTimeFormatter;
import java.util.Locale;

public record MensagemCliente(
        TipoMensagem tipo,
        String telefone,
        String nome,
        String servico,
        String dia,
        String hora,
        String link
) {

    private static final DateTimeFormatter DIA =
            DateTimeFormatter.ofPattern("EEEE, dd/MM", Locale.of("pt", "BR"));
    private static final DateTimeFormatter HORA = DateTimeFormatter.ofPattern("HH:mm");

    public static MensagemCliente de(Agendamento a, TipoMensagem tipo, String frontendUrl) {
        return new MensagemCliente(
                tipo,
                a.getClienteTelefone(),
                a.getClienteNome(),
                a.getServico().getNome(),
                a.getInicio().format(DIA),
                a.getInicio().format(HORA),
                frontendUrl + "/agendamento/" + a.getToken()
        );
    }
}