package com.adaptivebrowser.dto;

import java.util.Map;

public record OverlayActionDto(
    String type,
    String target,
    Map<String, String> css,
    String content
) {
}

