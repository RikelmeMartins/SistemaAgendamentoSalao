package br.com.espacobelezajk.backend.entity;

import jakarta.persistence.*;
import java.time.Duration;
import java.time.LocalDateTime;

@Entity
@Table(name = "mensagem")
public class Mensagem {

    private static final int MAXIMO_DE_TENTATIVAS = 3;
    private static final Duration ESPERA_ENTRE_TENTATIVAS = Duration.ofMinutes(5);

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "agendamento_id", nullable = false)
    private Agendamento agendamento;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TipoMensagem tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusMensagem status;

    @Column(name = "enviar_em", nullable = false)
    private LocalDateTime enviarEm;

    @Column(name = "enviada_em")
    private LocalDateTime enviadaEm;

    @Column(nullable = false)
    private int tentativas;

    protected Mensagem() {
    }

    public Mensagem(Agendamento agendamento, TipoMensagem tipo, LocalDateTime enviarEm) {
        this.agendamento = agendamento;
        this.tipo = tipo;
        this.enviarEm = enviarEm;
        this.status = StatusMensagem.PENDENTE;
    }

    public void marcarEnviada(LocalDateTime agora) {
        this.status = StatusMensagem.ENVIADA;
        this.enviadaEm = agora;
    }

    public void cancelar() {
        this.status = StatusMensagem.CANCELADA;
    }

    public void registrarFalha(LocalDateTime agora) {
        this.tentativas++;
        if (tentativas >= MAXIMO_DE_TENTATIVAS) {
            this.status = StatusMensagem.FALHOU;
        } else {
            this.enviarEm = agora.plus(ESPERA_ENTRE_TENTATIVAS);
        }
    }

    public Long getId() { return id; }
    public Agendamento getAgendamento() { return agendamento; }
    public TipoMensagem getTipo() { return tipo; }
    public StatusMensagem getStatus() { return status; }
    public LocalDateTime getEnviarEm() { return enviarEm; }
    public LocalDateTime getEnviadaEm() { return enviadaEm; }
    public int getTentativas() { return tentativas; }
}
