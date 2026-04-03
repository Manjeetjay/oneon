package com.adaptivebrowser.service;

import com.adaptivebrowser.dto.PresetRequest;
import com.adaptivebrowser.model.SitePreset;
import com.adaptivebrowser.repository.PresetRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
public class PresetService {

    private final PresetRepository presetRepository;

    public PresetService(PresetRepository presetRepository) {
        this.presetRepository = presetRepository;
    }

    public List<SitePreset> findByHostname(String hostname) {
        return presetRepository.findBySiteHostname(hostname);
    }

    public SitePreset create(PresetRequest request) {
        SitePreset preset = new SitePreset();
        preset.setUserId(UUID.fromString("00000000-0000-0000-0000-000000000001"));
        preset.setSiteHostname(request.siteHostname());
        preset.setPresetName(request.presetName());
        preset.setActionsJson(request.actionsJson());
        preset.setAutoApply(request.autoApply());
        return presetRepository.save(preset);
    }

    public SitePreset update(UUID id, PresetRequest request) {
        SitePreset preset = presetRepository.findById(id).orElseThrow();
        preset.setSiteHostname(request.siteHostname());
        preset.setPresetName(request.presetName());
        preset.setActionsJson(request.actionsJson());
        preset.setAutoApply(request.autoApply());
        return presetRepository.save(preset);
    }

    public void delete(UUID id) {
        presetRepository.deleteById(id);
    }
}

