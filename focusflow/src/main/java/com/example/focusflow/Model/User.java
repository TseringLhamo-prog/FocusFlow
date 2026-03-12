package com.example.focusflow.Model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import lombok.ToString;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@NoArgsConstructor
@AllArgsConstructor
@Setter
@Getter
@ToString

public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @NotBlank
    @Column(name = "name")
    private String name;

    @Column(name = "email", unique = true)
    private String email;

    @NotBlank
    @Column(name = "provider")
    private String provider; // Google, Github, etc.

    @Column(name = "provider_id")
    private String providerId; // Oauth provider unique ID

    @PastOrPresent
    @Column(name = "created_at")
    private LocalDateTime createdAt;

}
