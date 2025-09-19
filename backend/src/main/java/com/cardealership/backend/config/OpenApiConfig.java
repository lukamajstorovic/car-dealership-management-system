package com.cardealership.backend.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
   info = @Info(
      title = "API sustava za upravljanje autosalonima",
      version = "v1",
      description = "API za upravljanje autosalonima"
   )
)
public class OpenApiConfig {}
