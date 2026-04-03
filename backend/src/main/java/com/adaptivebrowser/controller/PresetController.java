package com.adaptivebrowser.controller;

import com.adaptivebrowser.dto.PresetRequest;
import com.adaptivebrowser.model.SitePreset;
import com.adaptivebrowser.service.PresetService;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/presets")
public class PresetController {

    private final PresetService presetService;

    public PresetController(PresetService presetService) {
        this.presetService = presetService;
    }

    @GetMapping
    public List<SitePreset> getByHostname(@RequestParam("hostname") String hostname) {
        return presetService.findByHostname(hostname);
    }

    @PostMapping
    public SitePreset create(@RequestBody PresetRequest request) {
        return presetService.create(request);
    }

    @PutMapping("/{id}")
    public SitePreset update(@PathVariable UUID id, @RequestBody PresetRequest request) {
        return presetService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable UUID id) {
        presetService.delete(id);
    }
}

