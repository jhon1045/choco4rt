package com.choco4rt.api.repo;

import com.choco4rt.api.domain.Pago;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PagoRepository extends JpaRepository<Pago, UUID> {
    Optional<Pago> findByReferencia(String referencia);
    @EntityGraph(attributePaths = {"pedido"})
    List<Pago> findAllByOrderByCreadoEnDesc();
}
