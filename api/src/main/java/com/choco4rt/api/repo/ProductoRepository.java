package com.choco4rt.api.repo;

import com.choco4rt.api.domain.Producto;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProductoRepository extends JpaRepository<Producto, UUID> {

    Optional<Producto> findBySlug(String slug);

    List<Producto> findByActivoTrueOrderByCategoriaAscNombreAsc();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Producto p where p.slug = :slug")
    Optional<Producto> buscarParaActualizar(@Param("slug") String slug);
}
