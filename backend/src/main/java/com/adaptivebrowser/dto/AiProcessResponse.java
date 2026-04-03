package com.adaptivebrowser.dto;

import java.util.List;

public record AiProcessResponse(
    String summary,
    List<OverlayActionDto> actions,
    String safetyCheck,
    String message
) {
}

