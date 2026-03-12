package com.example.focusflow.Service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.example.focusflow.Model.User;
import com.example.focusflow.Repositories.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User findOrCreateUser(String name, String email, String provider, String providerId) {

        return userRepository.findByEmail(email)
                .orElseGet(() -> {

                    User user = new User();
                    user.setName(name);
                    user.setEmail(email);
                    user.setProvider(provider);
                    user.setProviderId(providerId);
                    user.setCreatedAt(LocalDateTime.now());

                    return userRepository.save(user);
                });
    }

}
