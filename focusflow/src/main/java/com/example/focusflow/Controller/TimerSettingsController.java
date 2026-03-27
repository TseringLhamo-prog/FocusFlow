package com.example.focusflow.Controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.focusflow.DTO.TimerSettingsDto;
import com.example.focusflow.Service.TimerSettingsService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/timer-settings")
public class TimerSettingsController {

    private final TimerSettingsService timerSettingsService;

    public TimerSettingsController(TimerSettingsService timerSettingsService) {
        this.timerSettingsService = timerSettingsService;
    }

    @GetMapping("/me")
    public TimerSettingsDto getMySettings(@AuthenticationPrincipal OAuth2User principal) {
        return timerSettingsService.getSettingsForUser(getRequiredEmail(principal));
    }

    @PutMapping("/me")
    public TimerSettingsDto updateMySettings(
            @AuthenticationPrincipal OAuth2User principal,
            @Valid @RequestBody TimerSettingsDto timerSettingsDto) {

        return timerSettingsService.saveSettingsForUser(getRequiredEmail(principal), timerSettingsDto);
    }

    private String getRequiredEmail(OAuth2User principal) {
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication is required.");
        }

        String email = principal.getAttribute("email");

        if (email == null || email.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authenticated user email is unavailable.");
        }

        return email;
    }
}
