package br.com.espacobelezajk.backend.controller;

import br.com.espacobelezajk.backend.config.JwtConfig;
import br.com.espacobelezajk.backend.config.SecurityConfig;
import br.com.espacobelezajk.backend.entity.Servico;
import br.com.espacobelezajk.backend.repository.AgendamentoRepository;
import br.com.espacobelezajk.backend.repository.ServicoRepository;
import br.com.espacobelezajk.backend.service.AgendamentoService;
import br.com.espacobelezajk.backend.service.DisponibilidadeService;
import br.com.espacobelezajk.backend.service.LimiteAgendamentoService;
import br.com.espacobelezajk.backend.service.MensagemService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

import java.math.BigDecimal;
import java.time.LocalTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AgendamentoController.class)
@Import({SecurityConfig.class, JwtConfig.class, AgendamentoService.class, LimiteAgendamentoService.class})
@TestPropertySource(properties = "app.jwt.secret=segredo-usado-somente-nos-testes-123")
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class LimiteAgendamentoTest {

    @Autowired
    private MockMvc mvc;

    @MockitoBean
    private AgendamentoRepository agendamentoRepository;

    @MockitoBean
    private ServicoRepository servicoRepository;

    @MockitoBean
    private DisponibilidadeService disponibilidadeService;

    @MockitoBean
    private MensagemService mensagemService;

    @BeforeEach
    void preparar() {
        when(servicoRepository.getReferenceById(1L))
                .thenReturn(new Servico("Manicure", 45, new BigDecimal("25.00")));
        when(disponibilidadeService.horariosLivres(any(), any())).thenReturn(List.of(LocalTime.of(9, 0)));
    }

    @Test
    void recusaOQuartoAgendamentoMesmoMudandoOFormatoDoTelefone() throws Exception {
        agendar("(11) 98765-4321", "09:00").andExpect(status().isCreated());
        agendar("11987654321", "09:00").andExpect(status().isCreated());
        agendar("+55 11 98765-4321", "09:00").andExpect(status().isCreated());

        agendar("11 98765 4321", "09:00").andExpect(status().isTooManyRequests());
    }

    @Test
    void horarioIndisponivelNaoGastaOLimite() throws Exception {
        for (int i = 0; i < 12; i++) {
            agendar("11987654321", "10:00").andExpect(status().isConflict());
        }

        agendar("11987654321", "09:00").andExpect(status().isCreated());
    }

    private ResultActions agendar(String telefone, String hora) throws Exception {
        return mvc.perform(post("/api/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                        {"clienteNome": "Maria", "clienteTelefone": "%s", "servicoId": 1,
                         "data": "2099-12-24", "hora": "%s"}
                        """.formatted(telefone, hora)));
    }
}