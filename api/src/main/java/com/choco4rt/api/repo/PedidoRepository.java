package com.choco4rt.api.repo;

import com.choco4rt.api.domain.Pedido;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PedidoRepository extends JpaRepository<Pedido, UUID> {
    @EntityGraph(attributePaths = {"items", "cliente"})
    Optional<Pedido> findByNumero(String numero);
    @EntityGraph(attributePaths = {"items", "cliente"})
    List<Pedido> findAllByOrderByCreadoEnDesc();
    List<Pedido> findByEstadoOrderByCreadoEnDesc(String estado);
}
