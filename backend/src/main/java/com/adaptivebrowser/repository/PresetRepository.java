package com.adaptivebrowser.repository;

import com.adaptivebrowser.model.SitePreset;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PresetRepository extends JpaRepository<SitePreset, UUID> {
    List<SitePreset> findBySiteHostname(String siteHostname);
}

