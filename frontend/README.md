# Student Register — frontend

A React SPA for the Spring Boot Student Management backend.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## Connect it to your backend

1. Start your Spring Boot app (default `http://localhost:8080`).
2. In the app, the API field defaults to `http://localhost:8080/api/students` — click **Connect**.

## Enable CORS on the backend

Your frontend (`http://localhost:5173`) and backend (`http://localhost:8080`) are different origins, so
the browser will block the request unless the backend explicitly allows it. Add a global CORS config —
this is more reliable than a per-controller `@CrossOrigin` annotation because it also covers preflight
`OPTIONS` requests:

```java
package com.devworld.schoolManagementSystem.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig {

    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/api/**")
                        .allowedOrigins("http://localhost:5173")
                        .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }
}
```

Restart the backend after adding this. If you still see a CORS error in the browser console
(Network tab → the failed request → look for a red `OPTIONS` preflight), double-check the
`allowedOrigins` value matches exactly what your browser bar shows (including port).
