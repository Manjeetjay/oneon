package com.adaptivebrowser.controller;

import com.adaptivebrowser.dto.AiProcessRequest;
import com.adaptivebrowser.dto.AiProcessResponse;
import com.adaptivebrowser.service.AiProxyService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiProxyService aiProxyService;

    public AiController(AiProxyService aiProxyService) {
        this.aiProxyService = aiProxyService;
    }

    @PostMapping("/process")
    public AiProcessResponse process(@Valid @RequestBody AiProcessRequest request) {
        return aiProxyService.process(request);
    }
}

