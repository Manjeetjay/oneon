package com.adaptivebrowser.controller;

import com.adaptivebrowser.dto.UserSettingsDto;
import com.adaptivebrowser.service.UserService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public Map<String, Object> me() {
        return userService.getCurrentUserProfile();
    }

    @PutMapping("/me/settings")
    public Map<String, Object> updateSettings(@RequestBody UserSettingsDto settings) {
        return userService.updateSettings(settings);
    }
}

