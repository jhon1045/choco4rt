package com.choco4rt.api.config;

import com.fasterxml.jackson.core.StreamReadConstraints;
import org.springframework.boot.autoconfigure.jackson.Jackson2ObjectMapperBuilderCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Pone techo a lo que se acepta leer en un JSON: sin esto, un cuerpo muy anidado
 * o con cadenas gigantes puede tumbar el servicio.
 */
@Configuration
public class JsonConfig {

    @Bean
    public Jackson2ObjectMapperBuilderCustomizer limitesDeLectura() {
        return builder -> builder.postConfigurer(mapper -> mapper.getFactory().setStreamReadConstraints(
                StreamReadConstraints.builder()
                        .maxNestingDepth(40)
                        .maxStringLength(20_000)
                        .maxNumberLength(30)
                        .maxNameLength(200)
                        .build()));
    }
}
