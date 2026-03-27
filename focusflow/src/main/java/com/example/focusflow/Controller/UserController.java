package com.example.focusflow.Controller;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.example.focusflow.DTO.CurrentUserDto;
import com.example.focusflow.Model.User;
import com.example.focusflow.Service.UserService;

@RestController
@RequestMapping({ "/api/users", "/users" })
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public CurrentUserDto getCurrentUser(@AuthenticationPrincipal OAuth2User principal) {
        User user = userService.getByEmail(getRequiredEmail(principal));
        return new CurrentUserDto(user.getId(), user.getName(), user.getEmail());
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
