package com.adaptivebrowser.dto;

public record UserSettingsDto(
    String defaultMode,
    String colorScheme,
    int fontSize,
    String commandBarHotkey,
    boolean syncEnabled
) {
}
