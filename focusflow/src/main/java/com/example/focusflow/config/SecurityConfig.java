package com.example.focusflow.config;

import com.example.focusflow.Security.OAuth2LoginSuccessHandler;
import com.google.genai.Client;

import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.util.matcher.RegexRequestMatcher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

@Configuration
public class SecurityConfig {

        private final OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler;
        private final String frontendUrl;

        public SecurityConfig(
                        OAuth2LoginSuccessHandler oAuth2LoginSuccessHandler,
                        @Value("${app.frontend-url:http://localhost:4200}") String frontendUrl) {
                this.oAuth2LoginSuccessHandler = oAuth2LoginSuccessHandler;
                this.frontendUrl = frontendUrl;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

                http.authorizeHttpRequests(requests -> requests
                                .requestMatchers(
                                                "/api/private",
                                                "/api/users/**",
                                                "/users/**",
                                                "/api/streak/**",
                                                "/streak/**",
                                                "/api/sessions/**",
                                                "/sessions/**",
                                                "/api/timer-settings/**",
                                                "/api/study-types/**",
                                                "/api/rooms/**",
                                                "/api/studyTypes/**",
                                                "/study-types/**",
                                                "/rooms/**",
                                                "/studyTypes/**")
                                .authenticated()

                                .anyRequest().permitAll())
                                .oauth2Login(oauth -> oauth.successHandler(oAuth2LoginSuccessHandler))
                                .exceptionHandling(exceptionHandling -> exceptionHandling
                                                .defaultAuthenticationEntryPointFor(
                                                                new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED),
                                                                RegexRequestMatcher.regexMatcher("^/api/.*$")))
                                .logout(logout -> logout
                                                .logoutUrl("/logout")
                                                .logoutSuccessHandler((request, response, authentication) -> response
                                                                .sendRedirect(frontendUrl))
                                                .invalidateHttpSession(true)
                                                .clearAuthentication(true)
                                                .deleteCookies("JSESSIONID"))
                                .cors(Customizer.withDefaults());

                http.csrf(csrf -> csrf.disable());

                return http.build();

        }

        @Bean
        public CorsConfigurationSource corsConfigurationSource(
                        @Value("${app.frontend-url:http://localhost:4200}") String frontendUrl) {
                CorsConfiguration configuration = new CorsConfiguration();
                configuration.setAllowedOrigins(List.of(frontendUrl));
                configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                configuration.setAllowedHeaders(List.of("*"));
                configuration.setAllowCredentials(true);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", configuration);
                return source;
        }

        @Bean
        public Client geminiClient() {

                return new Client();
        }

}

// requestMatchers("/api/public").permitAll(). anyRequest().authenticated())
