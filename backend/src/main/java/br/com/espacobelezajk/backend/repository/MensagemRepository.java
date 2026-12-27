package br.com.espacobelezajk.backend.repository;

import br.com.espacobelezajk.backend.entity.Agendamento;
import br.com.espacobelezajk.backend.entity.Mensagem;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface MensagemRepository extends JpaRepository<Mensagem, Long> {

    @Query("""
            SELECT m.id FROM Mensagem m
            WHERE m.status = br.com.espacobelezajk.backend.entity.StatusMensagem.PENDENTE
              AND m.enviarEm <= :agora
            ORDER BY m.enviarEm
            """)
    List<Long> buscarIdsParaEnviar(@Param("agora") LocalDateTime agora);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT m FROM Mensagem m
            WHERE m.id = :id
              AND m.status = br.com.espacobelezajk.backend.entity.StatusMensagem.PENDENTE
            """)
    Optional<Mensagem> travarPendente(@Param("id") Long id);

    @Modifying
    @Query("""
            UPDATE Mensagem m
            SET m.status = br.com.espacobelezajk.backend.entity.StatusMensagem.CANCELADA
            WHERE m.agendamento = :agendamento
              AND m.status = br.com.espacobelezajk.backend.entity.StatusMensagem.PENDENTE
            """)
    void cancelarPendentes(@Param("agendamento") Agendamento agendamento);
}
