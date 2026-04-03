package com.adaptivebrowser.dto;

public record PresetRequest(
    String siteHostname,
    String presetName,
    String actionsJson,
    boolean autoApply
) {
}

