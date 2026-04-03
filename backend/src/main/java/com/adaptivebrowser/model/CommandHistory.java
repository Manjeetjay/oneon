package com.adaptivebrowser.model;

import java.time.Instant;
import java.util.UUID;

public class CommandHistory {

    private UUID id = UUID.randomUUID();
    private UUID userId;
    private String url;
    private String command;
    private String actionsAppliedJson;
    private Instant timestamp = Instant.now();

    public UUID getId() {
        return id;
    }

    public void setId(UUID id) {
        this.id = id;
    }

    public UUID getUserId() {
        return userId;
    }

    public void setUserId(UUID userId) {
        this.userId = userId;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getCommand() {
        return command;
    }

    public void setCommand(String command) {
        this.command = command;
    }

    public String getActionsAppliedJson() {
        return actionsAppliedJson;
    }

    public void setActionsAppliedJson(String actionsAppliedJson) {
        this.actionsAppliedJson = actionsAppliedJson;
    }

    public Instant getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(Instant timestamp) {
        this.timestamp = timestamp;
    }
}

