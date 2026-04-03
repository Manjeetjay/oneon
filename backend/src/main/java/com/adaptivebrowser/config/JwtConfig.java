package com.adaptivebrowser.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "adaptive.jwt")
public record JwtConfig(String secret, long expirySeconds) {
}

