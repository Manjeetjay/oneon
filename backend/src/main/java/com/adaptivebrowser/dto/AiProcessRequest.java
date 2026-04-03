package com.adaptivebrowser.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record AiProcessRequest(
    @NotBlank String command,
    @NotNull Map<String, Object> pageSnapshot
) {
}

