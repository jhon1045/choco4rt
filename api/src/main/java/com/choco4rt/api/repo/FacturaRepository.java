package com.choco4rt.api.repo;

import com.choco4rt.api.domain.Factura;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface FacturaRepository extends JpaRepository<Factura, UUID> {
    Optional<Factura> findByNumero(String numero);
    @EntityGraph(attributePaths = {"pedido"})
    List<Factura> findAllByOrderByFechaDesc();
}
