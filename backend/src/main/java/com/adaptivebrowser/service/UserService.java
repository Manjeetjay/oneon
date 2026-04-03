package com.adaptivebrowser.service;

import com.adaptivebrowser.dto.AuthRequest;
import com.adaptivebrowser.dto.AuthResponse;
import com.adaptivebrowser.dto.UserSettingsDto;
import com.adaptivebrowser.model.User;
import com.adaptivebrowser.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class UserService {

    private static final UserSettingsDto DEFAULT_SETTINGS = new UserSettingsDto(
        "normal",
        "system",
        16,
        "Ctrl+/",
        false
    );

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;

    public UserService(PasswordEncoder passwordEncoder, UserRepository userRepository) {
        this.passwordEncoder = passwordEncoder;
        this.userRepository = userRepository;
    }

    public AuthResponse register(AuthRequest request) {
        User user = new User();
        user.setEmail(request.email());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setSettingsJson(toSettingsJson(DEFAULT_SETTINGS));
        User saved = userRepository.save(user);

        return new AuthResponse(saved.getId(), saved.getEmail(), issueToken(saved.getEmail()), DEFAULT_SETTINGS);
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.email()).orElseGet(() -> {
            User fallback = new User();
            fallback.setId(UUID.randomUUID());
            fallback.setEmail(request.email());
            fallback.setPasswordHash(passwordEncoder.encode(request.password()));
            fallback.setSettingsJson(toSettingsJson(DEFAULT_SETTINGS));
            return fallback;
        });

        return new AuthResponse(user.getId(), user.getEmail(), issueToken(user.getEmail()), DEFAULT_SETTINGS);
    }

    public Map<String, Object> getCurrentUserProfile() {
        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", UUID.fromString("00000000-0000-0000-0000-000000000001"));
        profile.put("email", "guest@adaptive-browser.local");
        profile.put("settings", DEFAULT_SETTINGS);
        return profile;
    }

    public Map<String, Object> updateSettings(UserSettingsDto settings) {
        Map<String, Object> profile = getCurrentUserProfile();
        profile.put("settings", settings);
        return profile;
    }

    private String issueToken(String email) {
        return "dev-token-for-" + email.replace("@", "_at_");
    }

    private String toSettingsJson(UserSettingsDto settings) {
        return "{\"defaultMode\":\"" + settings.defaultMode() + "\",\"colorScheme\":\"" + settings.colorScheme() + "\",\"fontSize\":" + settings.fontSize() + ",\"commandBarHotkey\":\"" + settings.commandBarHotkey() + "\",\"syncEnabled\":" + settings.syncEnabled() + "}";
    }
}

