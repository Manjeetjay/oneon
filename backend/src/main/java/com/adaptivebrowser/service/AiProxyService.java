package com.adaptivebrowser.service;

import com.adaptivebrowser.dto.AiProcessRequest;
import com.adaptivebrowser.dto.AiProcessResponse;
import com.adaptivebrowser.dto.OverlayActionDto;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AiProxyService {

    public AiProcessResponse process(AiProcessRequest request) {
        Map<String, Object> snapshot = request.pageSnapshot();
        boolean sensitive = Boolean.TRUE.equals(snapshot.get("sensitivePage"));
        if (sensitive) {
            return new AiProcessResponse(
                "Sensitive page detected",
                List.of(),
                "block",
                "Customization is disabled on payment, banking, and sign-in flows."
            );
        }

        String command = request.command().toLowerCase();
        List<OverlayActionDto> actions = new ArrayList<>();

        if (command.contains("focus")) {
            actions.addAll(buildFocusActions(snapshot));
        }
        if (command.contains("sidebar")) {
            actions.add(new OverlayActionDto("hide", ".sidebar, aside, [role='complementary']", null, null));
        }
        if (command.contains("dark")) {
            actions.add(new OverlayActionDto("restyle", "html, body", Map.of("background", "#111827", "color", "#f9fafb"), null));
        }
        if (command.contains("bigger text") || command.contains("font")) {
            actions.add(new OverlayActionDto("restyle", "main, article, p, li", Map.of("font-size", "20px", "line-height", "1.75"), null));
        }
        if (command.contains("summarize")) {
            actions.add(new OverlayActionDto("inject-overlay", null, null, "Claude summary hook will render here once the API key and upstream client are connected."));
        }

        if (actions.isEmpty()) {
            return new AiProcessResponse(
                "Command requires expanded AI planning",
                List.of(),
                "warn",
                "The backend seam is ready, but this request still needs the final Claude prompt + response parser hookup."
            );
        }

        return new AiProcessResponse(
            "Generated a reversible overlay plan",
            actions,
            "none",
            "Action plan created successfully."
        );
    }

    @SuppressWarnings("unchecked")
    private List<OverlayActionDto> buildFocusActions(Map<String, Object> snapshot) {
        Object rawNoise = snapshot.get("detectedNoiseElements");
        if (!(rawNoise instanceof List<?> noiseElements) || noiseElements.isEmpty()) {
            return List.of(
                new OverlayActionDto("hide", ".sidebar, .ad, .ads, .newsletter-modal, .cookie-banner", null, null)
            );
        }

        List<OverlayActionDto> actions = new ArrayList<>();
        for (Object item : noiseElements) {
            if (!(item instanceof Map<?, ?> entry)) {
                continue;
            }
            Object selector = entry.get("selector");
            if (selector != null) {
                actions.add(new OverlayActionDto("hide", selector.toString(), null, null));
            }
            if (actions.size() >= 6) {
                break;
            }
        }
        return actions;
    }
}

