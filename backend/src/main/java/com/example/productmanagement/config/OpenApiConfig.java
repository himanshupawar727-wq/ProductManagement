package com.example.productmanagement.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI productManagementOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("Product Management API")
                        .description("RESTful API for managing product catalog and inventory backed by H2.")
                        .version("v1"));
    }
}
