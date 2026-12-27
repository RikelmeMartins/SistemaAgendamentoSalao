package br.com.espacobelezajk.backend.service;

import br.com.espacobelezajk.backend.dto.MensagemCliente;

public interface EnviadorMensagem {

    void enviar(MensagemCliente mensagem);
}
