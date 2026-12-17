package com.choco4rt.api;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class Choco4rtApplication {
    public static void main(String[] args) {
        SpringApplication.run(Choco4rtApplication.class, args);
    }
}
